// Purge les donnees de demonstration (seed maquette) : urgents non-gmail + logs lies.
// Rejouable : node scripts/seed-from-mockup.js restaure la demo.
// Usage : DASHBOARD_TOKEN=... node scripts/purge-demo.js (token exige, jamais d'effacement aveugle)
import "dotenv/config.js";
import Database from "better-sqlite3";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

if (!process.env.DASHBOARD_TOKEN) {
  console.error("KO : DASHBOARD_TOKEN requis.");
  process.exit(1);
}
const here = dirname(fileURLToPath(import.meta.url));
const db = new Database(join(here, "..", "data", "email-automation.db"));
const logs = db
  .prepare(
    "DELETE FROM actions_log WHERE urgent_id IS NULL OR urgent_id NOT LIKE 'gmail:%'",
  )
  .run();
const urgents = db
  .prepare("DELETE FROM urgents WHERE id NOT LIKE 'gmail:%'")
  .run();
db.close();
console.log(JSON.stringify({ logs: logs.changes, urgents: urgents.changes }));
