import "dotenv/config";
import { closeDatabase, runMigrations } from "../src/server/database";

try {
  await runMigrations();
  console.log("Migration PostgreSQL terminée.");
} finally {
  await closeDatabase();
}

