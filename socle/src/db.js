// Accès SQLite (better-sqlite3 : synchrone, simple, pas de pool nécessaire en local)
// Le schéma est aligné sur le contrat de /api/lead (compatible futur pont EspoCRM).
import Database from "better-sqlite3";
import { config } from "./config.js";

const db = new Database(config.dbPath);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS leads (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    email      TEXT NOT NULL,
    phone      TEXT,
    source     TEXT,
    message    TEXT,
    page       TEXT,
    referrer   TEXT,
    consent    INTEGER NOT NULL DEFAULT 0,
    status     TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const insertLead = db.prepare(`
  INSERT INTO leads (name, email, phone, source, message, page, referrer, consent)
  VALUES (@name, @email, @phone, @source, @message, @page, @referrer, @consent)
`);

const getLead = db.prepare("SELECT * FROM leads WHERE id = ?");

// Migration idempotente : rattache le lead à sa fiche Twenty (NULL = pas synchronisé)
try {
	db.exec("ALTER TABLE leads ADD COLUMN twenty_id TEXT");
} catch {
	// Colonne déjà présente, rien à faire
}

const markLead = db.prepare(
	"UPDATE leads SET status = @status, twenty_id = @twentyId WHERE id = @id",
);

export function markSync(id, status, twentyId = null) {
	markLead.run({ id, status, twentyId });
}

export function createLead(lead) {
	const info = insertLead.run(lead);
	return getLead.get(info.lastInsertRowid);
}
