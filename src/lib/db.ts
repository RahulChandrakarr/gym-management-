import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@/generated/prisma/client";

const READ_OPERATIONS = new Set([
  "findUnique",
  "findUniqueOrThrow",
  "findFirst",
  "findFirstOrThrow",
  "findMany",
  "count",
  "aggregate",
  "groupBy",
]);

function messageOf(error: unknown): string {
  const parts: string[] = [];
  let e: unknown = error;
  for (let i = 0; e && i < 4; i++) {
    parts.push(String((e as { message?: unknown }).message ?? e));
    e = (e as { cause?: unknown }).cause;
  }
  return parts.join(" | ");
}

/** Neon sometimes fails to open a connection or drops one. Decide whether trying again is safe. */
function canRetry(operation: string, error: unknown): boolean {
  const message = messageOf(error);
  // Failed before connecting: nothing reached the database, so any operation can run again.
  if (/timeout exceeded when trying to connect|Connection terminated due to connection timeout|ECONNRESET|ETIMEDOUT|ENOTFOUND/i.test(message)) return true;
  // Dropped mid-query: only reads are safe to repeat; a write may already have happened.
  return READ_OPERATIONS.has(operation) && /Connection terminated unexpectedly|ErrorEvent|socket hang up/i.test(message);
}

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  const adapter = new PrismaNeon(
    {
      connectionString,
      // Neon closes idle connections (and suspends idle computes). Drop ours first so the
      // pool rarely hands out a dead socket.
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 15_000,
    },
    {
      // A dropped idle connection is not fatal: log it and let the pool open a new one.
      onPoolError: (err) => console.warn("[db] pool connection dropped:", err.message),
      onConnectionError: (err) => console.warn("[db] connection error:", err.message),
    },
  );
  return new PrismaClient({ adapter }).$extends({
    query: {
      $allModels: {
        async $allOperations({ operation, args, query }) {
          try {
            return await query(args);
          } catch (error) {
            if (!canRetry(operation, error)) throw error;
            console.warn(`[db] retrying ${operation} after: ${messageOf(error).slice(0, 120)}`);
            await new Promise((r) => setTimeout(r, 250));
            return await query(args);
          }
        },
      },
    },
  });
}

type Db = ReturnType<typeof createClient>;

// Reuse one client across hot reloads in development.
const globalForPrisma = globalThis as unknown as { prisma?: Db };

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
