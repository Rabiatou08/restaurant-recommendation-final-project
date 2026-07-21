import fs from "fs";
import path from "path";
import { Pool } from "pg";

let pool: Pool | null = null;

export function getPool(): Pool | null {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) return null;
  if (!pool) {
    pool = new Pool({
      connectionString,
      max: Number(process.env.DATABASE_POOL_SIZE || 10),
      ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined,
    });
  }
  return pool;
}

export async function runMigrations(): Promise<void> {
  const db = getPool();
  if (!db) throw new Error("DATABASE_URL est requis pour exécuter les migrations.");
  const migrationDir = path.join(process.cwd(), "database");
  const migrations = fs.readdirSync(migrationDir).filter(file => file.endsWith(".sql")).sort();
  for (const migration of migrations) {
    const sql = fs.readFileSync(path.join(migrationDir, migration), "utf8");
    await db.query(sql);
  }
}

export async function closeDatabase(): Promise<void> {
  if (pool) await pool.end();
  pool = null;
}
