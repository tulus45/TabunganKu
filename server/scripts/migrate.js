import fs from "node:fs";
import path from "node:path";
import { db, get, run } from "../database.js";
import { nowIso } from "../utils/time.js";
import { resolveServerPath } from "../config/env.js";

const migrationsDir = resolveServerPath("./database/migrations");

db.exec(`
  CREATE TABLE IF NOT EXISTS migrations (
    name TEXT PRIMARY KEY,
    executed_at TEXT NOT NULL
  )
`);

const migrationFiles = fs
  .readdirSync(migrationsDir)
  .filter((file) => file.endsWith(".sql"))
  .sort((left, right) => left.localeCompare(right));

let executedCount = 0;

for (const fileName of migrationFiles) {
  const exists = get("SELECT name FROM migrations WHERE name = ?", fileName);
  if (exists) {
    continue;
  }

  const sql = fs.readFileSync(path.join(migrationsDir, fileName), "utf8");
  db.exec(sql);
  run("INSERT INTO migrations (name, executed_at) VALUES (?, ?)", fileName, nowIso());
  executedCount += 1;
  console.log(`Applied migration ${fileName}`);
}

if (executedCount === 0) {
  console.log("No pending migrations.");
} else {
  console.log(`Applied ${executedCount} migration(s).`);
}

