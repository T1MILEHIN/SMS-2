import "dotenv/config";
import mysql from "mysql2/promise";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const connectionUrl = process.env.PORTAL_DATABASE_URL || process.env.DATABASE_URL;
if (!connectionUrl) throw new Error("PORTAL_DATABASE_URL is required.");

const connection = await mysql.createConnection(connectionUrl);
await connection.execute("CREATE TABLE IF NOT EXISTS __portal_migrations (name VARCHAR(255) PRIMARY KEY, applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)");
const [appliedRows] = await connection.execute("SELECT name FROM __portal_migrations");
const applied = new Set(appliedRows.map(row => row.name));
const migrationsDir = resolve(import.meta.dirname, "..", "drizzle", "migrations");
const files = readdirSync(migrationsDir).filter(file => file.endsWith(".sql")).sort();

for (const file of files) {
  if (applied.has(file)) continue;
  const statements = readFileSync(resolve(migrationsDir, file), "utf8")
    .split("--> statement-breakpoint")
    .map(statement => statement.trim())
    .filter(Boolean);
  for (const statement of statements) await connection.query(statement);
  await connection.execute("INSERT INTO __portal_migrations (name) VALUES (?)", [file]);
  console.log(`Applied ${file}`);
}

await connection.end();
console.log("MySQL portal schema is up to date.");
