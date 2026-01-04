import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

// We allow starting without DB for this specific ephemeral app if strictly needed, 
// but standard template requires it. 
// If DATABASE_URL is missing, we might fail, but for now we assume it's there 
// or we mock it if we strictly don't use it.
// However, the prompt implies "Use Node.js + WebSocket OR Realtime DB".
// I'll stick to the standard db.ts pattern.

if (!process.env.DATABASE_URL) {
  console.warn("DATABASE_URL not set. DB features will not work.");
}

export const pool = new Pool({ connectionString: process.env.DATABASE_URL || "postgres://localhost:5432/postgres" });
export const db = drizzle(pool, { schema });
