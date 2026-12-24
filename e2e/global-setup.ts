// Removes every gym that belongs to a test user, so each run starts like a new client.
import "dotenv/config";
import { neon } from "@neondatabase/serverless";

export default async function globalSetup() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const sql = neon(url);
  await sql`delete from "Gym" where id in (select "gymId" from "GymUser" where "userId" like 'dev-%')`;
}
