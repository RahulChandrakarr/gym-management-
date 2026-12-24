import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Migrations need Neon's direct (non-pooled) connection.
    // Left empty when unset so that `prisma generate` still runs.
    url: process.env.DIRECT_URL ?? "",
  },
});
