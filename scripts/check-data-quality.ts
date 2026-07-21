import "dotenv/config";
import { closeDatabase, getPool } from "../src/server/database";

type Check = { name: string; count: number; severity: "error" | "warning" };

async function main(): Promise<void> {
  const db = getPool();
  if (!db) throw new Error("DATABASE_URL est requis.");

  const queries: Array<[string, Check["severity"], string]> = [
    ["restaurants sans source", "error", `SELECT count(*)::int AS count FROM restaurants r WHERE NOT EXISTS (SELECT 1 FROM restaurant_sources s WHERE s.restaurant_id=r.id)`],
    ["restaurants sans coordonnées", "warning", `SELECT count(*)::int AS count FROM restaurants WHERE latitude IS NULL OR longitude IS NULL`],
    ["restaurants sans adresse", "warning", `SELECT count(*)::int AS count FROM restaurants WHERE address IS NULL OR btrim(address)=''`],
    ["doublons source/external_id", "error", `SELECT count(*)::int AS count FROM (SELECT source_id, external_id FROM restaurant_sources GROUP BY 1,2 HAVING count(*)>1) x`],
    ["restaurants vérifiés sans date", "error", `SELECT count(*)::int AS count FROM restaurants WHERE verification_status <> 'unverified' AND verified_at IS NULL`],
    ["menus vérifiés sans source", "error", `SELECT count(*)::int AS count FROM menus WHERE verification_status <> 'unverified' AND source_id IS NULL`],
    ["sources sans attribution/licence", "warning", `SELECT count(*)::int AS count FROM data_sources WHERE attribution_text IS NULL OR license_name IS NULL`],
  ];

  const checks: Check[] = [];
  for (const [name, severity, query] of queries) {
    const result = await db.query(query);
    checks.push({ name, severity, count: result.rows[0].count });
  }

  for (const check of checks) {
    const symbol = check.count === 0 ? "✓" : check.severity === "error" ? "✗" : "!";
    console.log(`${symbol} ${check.name}: ${check.count}`);
  }
  if (checks.some((check) => check.severity === "error" && check.count > 0)) process.exitCode = 1;
}

try {
  await main();
} finally {
  await closeDatabase();
}

