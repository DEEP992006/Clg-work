import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { config } from "../config";
import * as schema from "./schema";

/**
 * Shared pg pool. The pool is lazy — the API boots even if Postgres is
 * temporarily unreachable; /ready reports 503 until it answers.
 */
export const pool = new Pool({
  connectionString: config.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

export const db = drizzle(pool, { schema });

/** Lightweight DB ping for /ready. Resolves true/false, never throws. */
export async function pingDb(timeoutMs = 2000): Promise<boolean> {
  let client;
  try {
    client = await pool.connect();
    await Promise.race([
      client.query("SELECT 1"),
      new Promise((_, reject) => setTimeout(() => reject(new Error("db ping timeout")), timeoutMs)),
    ]);
    return true;
  } catch {
    return false;
  } finally {
    client?.release();
  }
}
