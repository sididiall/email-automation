// Acces SQLite (better-sqlite3, miroir socle/src/db.js : synchrone, WAL).
// Tables : urgents (file a valider), actions_log (historique sans PII :
// hash expediteur + domaine, jamais de corps), rules (priorites configurables).
// Schema compatible Postgres (types simples) pour la bascule prod/VPS.
import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import Database from "better-sqlite3";
import { config } from "./config.js";

mkdirSync(config.dataDir, { recursive: true });
const db = new Database(join(config.dataDir, "email-automation.db"));
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS urgents (
    id         TEXT PRIMARY KEY,
    mailbox    TEXT NOT NULL,
    sender_hash TEXT NOT NULL,
    sender_domain TEXT NOT NULL,
    subject    TEXT NOT NULL,
    classe     TEXT NOT NULL CHECK (classe IN ('prospect','expiration','facture','incident','autre')),
    draft      TEXT,
    status     TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','validated','edited','rejected','sent')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS actions_log (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    urgent_id  TEXT,
    action     TEXT NOT NULL,
    sender_domain TEXT,
    op         TEXT NOT NULL DEFAULT 'dashboard',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS rules (
    key        TEXT PRIMARY KEY,
    value      TEXT NOT NULL
  );
`);
// Colonnes ajoutées après coup (ALTER idempotent pour les bases existantes,
// prod déjà créée sans elles).
try {
  db.exec("ALTER TABLE urgents ADD COLUMN payload TEXT");
} catch {
  // Colonne déjà présente : erreur "duplicate column name" attendue, rien à faire.
}
try {
  db.exec(
    "ALTER TABLE actions_log ADD COLUMN op TEXT NOT NULL DEFAULT 'dashboard'",
  );
} catch {
  // Colonne déjà présente sur les bases existantes, rien à faire.
}

const DEFAULT_RULES = {
  urgent_keywords: [
    "devis",
    "facture",
    "expiration",
    "urgent",
    "incident",
    "relance",
  ],
  vip_senders: [],
  spam_rules: [
    "loterie",
    "gagner de l'argent",
    "crypto x100",
    "pret sans justificatif",
  ],
  notify_on: ["prospect", "expiration", "facture", "incident"],
};
for (const [key, value] of Object.entries(DEFAULT_RULES)) {
  db.prepare("INSERT OR IGNORE INTO rules (key, value) VALUES (?, ?)").run(
    key,
    JSON.stringify(value),
  );
}

export const hashSender = (sender = "") =>
  createHash("sha256").update(sender.toLowerCase()).digest("hex").slice(0, 16);

const insertUrgent = db.prepare(`
  INSERT INTO urgents (id, mailbox, sender_hash, sender_domain, subject, classe, draft, payload)
  VALUES (@id, @mailbox, @sender_hash, @sender_domain, @subject, @classe, @draft, @payload)
`);
const getUrgent = db.prepare("SELECT * FROM urgents WHERE id = ?");
const listPendingStmt = db.prepare(
  "SELECT * FROM urgents WHERE status = 'pending' ORDER BY created_at DESC",
);
const insertLog = db.prepare(
  "INSERT INTO actions_log (urgent_id, action, sender_domain, op) VALUES (@urgent_id, @action, @sender_domain, @op)",
);
const countStatus = db.prepare(
  "SELECT COUNT(*) AS n FROM urgents WHERE status = ?",
);
const countSpam = db.prepare(
  "SELECT COUNT(*) AS n FROM actions_log WHERE action = 'spam_deleted'",
);

export function addUrgent({
  id,
  mailbox,
  sender = "",
  subject,
  classe,
  draft = null,
  payload = null,
}) {
  const sender_hash = hashSender(sender);
  const sender_domain = (sender.split("@")[1] || "")
    .toLowerCase()
    .slice(0, 253);
  const row = {
    id,
    mailbox,
    sender_hash,
    sender_domain,
    subject,
    classe,
    draft,
    payload: payload ? JSON.stringify(payload) : null,
  };
  insertUrgent.run(row);
  return getUrgent.get(id);
}

export function stats() {
  return {
    spam_deleted: countSpam.get().n,
    auto_handled: countStatus.get("validated").n + countStatus.get("edited").n,
    pending: countStatus.get("pending").n,
  };
}

export function logAction(
  urgent_id,
  action,
  sender_domain = null,
  op = "dashboard",
) {
  insertLog.run({ urgent_id, action, sender_domain, op });
}

export function transition(id, status, draft) {
  const found = getUrgent.get(id);
  if (!found) return null;
  if (found.status !== "pending" && status !== found.status) {
    if (found.status !== "pending")
      throw new Error(`transition ${found.status} -> ${status} interdite`);
  }
  let payload = found.payload;
  if (draft !== undefined && draft !== null && payload) {
    try {
      const obj = JSON.parse(payload);
      payload = JSON.stringify({ ...obj, brouillon: draft });
    } catch {
      // Payload non-JSON (ancien seed) : on garde la colonne draft seule.
    }
  }
  db.prepare(
    "UPDATE urgents SET status = @status, draft = COALESCE(@draft, draft), payload = COALESCE(@payload, payload), updated_at = datetime('now') WHERE id = @id",
  ).run({ id, status, draft: draft ?? null, payload });
  logAction(id, status, found.sender_domain);
  return getUrgent.get(id);
}

// Sauvegarde un brouillon (ex: generation LLM) sans changer le statut
// ni ecrire dans l'historique : generer n'est pas une decision.
export function saveDraft(id, draft) {
  const found = getUrgent.get(id);
  if (!found) return null;
  let payload = found.payload;
  if (payload) {
    try {
      const obj = JSON.parse(payload);
      payload = JSON.stringify({ ...obj, brouillon: draft });
    } catch {
      // Payload non-JSON : on garde la colonne draft seule.
    }
  }
  db.prepare(
    "UPDATE urgents SET draft = @draft, payload = COALESCE(@payload, payload), updated_at = datetime('now') WHERE id = @id",
  ).run({ id, draft, payload });
  return getUrgent.get(id);
}

export function getUrgentRow(id) {
  if (typeof id !== "string" || id.length > 120) return null;
  return getUrgent.get(id) || null;
}

export function listPending() {
  return listPendingStmt.all();
}

export function listHistory(limit = 100) {
  return db
    .prepare("SELECT * FROM actions_log ORDER BY id DESC LIMIT ?")
    .all(Math.min(Math.max(Number(limit) || 100, 1), 500));
}

export function getRules() {
  const rows = db.prepare("SELECT key, value FROM rules").all();
  return Object.fromEntries(rows.map((r) => [r.key, JSON.parse(r.value)]));
}

export function setRules(patch) {
  const allowed = [
    "urgent_keywords",
    "vip_senders",
    "spam_rules",
    "notify_on",
    "class_rules",
    "vip",
    "blacklist",
  ];
  const stmt = db.prepare(
    "INSERT INTO rules (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
  );
  for (const key of allowed) {
    if (patch[key] !== undefined) stmt.run(key, JSON.stringify(patch[key]));
  }
  return getRules();
}

// ---------- Recherche plein texte (FTS5) ----------
// Index sur objet + domaine expediteur + brouillon. Jamais d'adresse complete.
db.exec(`
  CREATE VIRTUAL TABLE IF NOT EXISTS urgents_fts USING fts5(
    subject, sender_domain, draft, content='urgents', content_rowid='rowid'
  );
  CREATE TRIGGER IF NOT EXISTS urgents_fts_ai AFTER INSERT ON urgents BEGIN
    INSERT INTO urgents_fts(rowid, subject, sender_domain, draft)
    VALUES (new.rowid, new.subject, new.sender_domain, COALESCE(new.draft, ''));
  END;
  CREATE TRIGGER IF NOT EXISTS urgents_fts_ad AFTER DELETE ON urgents BEGIN
    INSERT INTO urgents_fts(urgents_fts, rowid, subject, sender_domain, draft)
    VALUES ('delete', old.rowid, old.subject, old.sender_domain, COALESCE(old.draft, ''));
  END;
  CREATE TRIGGER IF NOT EXISTS urgents_fts_au AFTER UPDATE ON urgents BEGIN
    INSERT INTO urgents_fts(urgents_fts, rowid, subject, sender_domain, draft)
    VALUES ('delete', old.rowid, old.subject, old.sender_domain, COALESCE(old.draft, ''));
    INSERT INTO urgents_fts(rowid, subject, sender_domain, draft)
    VALUES (new.rowid, new.subject, new.sender_domain, COALESCE(new.draft, ''));
  END;
`);
// Backfill idempotent : si la file a des lignes absentes de l'index, on les ajoute.
try {
  db.exec(`
    INSERT INTO urgents_fts(rowid, subject, sender_domain, draft)
    SELECT rowid, subject, sender_domain, COALESCE(draft, '')
    FROM urgents WHERE rowid NOT IN (SELECT rowid FROM urgents_fts);
  `);
} catch {
  // FTS indisponible : la recherche retournera une liste vide, sans casser le reste.
}

export function searchUrgents(query, limit = 50) {
  const q = String(query || "")
    .trim()
    .slice(0, 200);
  if (!q) return [];
  // Requete FTS5 securisee : termes entre guillemets, sans operateurs injectes.
  const safe = `"${q.replace(/"/g, '""')}"`;
  try {
    return db
      .prepare(
        `SELECT u.* FROM urgents_fts f JOIN urgents u ON u.rowid = f.rowid
         WHERE urgents_fts MATCH ? ORDER BY u.created_at DESC LIMIT ?`,
      )
      .all(safe, Math.min(Math.max(Number(limit) || 50, 1), 200));
  } catch {
    return [];
  }
}

// ---------- Base documentaire (RAG factures/RGPD, phase S5) ----------
// Vide tant que l'utilisateur n'a fourni aucun document : etat vide explicite.
db.exec(`
  CREATE TABLE IF NOT EXISTS documents (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    titre      TEXT NOT NULL,
    source     TEXT NOT NULL DEFAULT 'manuel',
    contenu    TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE VIRTUAL TABLE IF NOT EXISTS documents_fts USING fts5(
    titre, contenu, content='documents', content_rowid='rowid'
  );
  CREATE TRIGGER IF NOT EXISTS documents_fts_ai AFTER INSERT ON documents BEGIN
    INSERT INTO documents_fts(rowid, titre, contenu)
    VALUES (new.rowid, new.titre, new.contenu);
  END;
  CREATE TRIGGER IF NOT EXISTS documents_fts_ad AFTER DELETE ON documents BEGIN
    INSERT INTO documents_fts(documents_fts, rowid, titre, contenu)
    VALUES ('delete', old.rowid, old.titre, old.contenu);
  END;
`);

export function addDocument({ titre, source = "manuel", contenu }) {
  const info = db
    .prepare("INSERT INTO documents (titre, source, contenu) VALUES (?, ?, ?)")
    .run(titre, source, contenu);
  return db
    .prepare("SELECT * FROM documents WHERE id = ?")
    .get(info.lastInsertRowid);
}

export function listDocuments() {
  return db
    .prepare(
      "SELECT id, titre, source, length(contenu) AS taille, created_at FROM documents ORDER BY id DESC",
    )
    .all();
}

export function searchDocuments(query, limit = 5) {
  const q = String(query || "")
    .trim()
    .slice(0, 200);
  if (!q) return [];
  const safe = `"${q.replace(/"/g, '""')}"`;
  try {
    return db
      .prepare(
        `SELECT d.* FROM documents_fts f JOIN documents d ON d.rowid = f.rowid
         WHERE documents_fts MATCH ? LIMIT ?`,
      )
      .all(safe, Math.min(Math.max(Number(limit) || 5, 1), 20));
  } catch {
    return [];
  }
}

// ---------- SLA : delai de traitement par classe ----------
// Delai = created_at (file) -> premiere action validated/edited/rejected.
export function slaStats() {
  const rows = db
    .prepare(
      `SELECT u.classe AS classe,
              (strftime('%s', MIN(a.created_at)) - strftime('%s', u.created_at)) AS delai_s
       FROM urgents u JOIN actions_log a ON a.urgent_id = u.id
       WHERE a.action IN ('validated', 'edited', 'rejected')
       GROUP BY u.id`,
    )
    .all();
  const byClass = {};
  for (const r of rows) {
    const b = (byClass[r.classe] = byClass[r.classe] || { n: 0, total: 0 });
    b.n++;
    b.total += Math.max(0, r.delai_s || 0);
  }
  const par_classe = {};
  for (const [classe, b] of Object.entries(byClass)) {
    par_classe[classe] = {
      traites: b.n,
      delai_moyen_min: Math.round(b.total / b.n / 60),
    };
  }
  const vieux = db
    .prepare(
      `SELECT classe, COUNT(*) AS n FROM urgents WHERE status = 'pending'
       AND created_at < datetime('now', '-7 days') GROUP BY classe`,
    )
    .all();
  return { par_classe, file_plus_7j: vieux };
}

// ---------- Relances : prospects sans reponse depuis N jours ----------
export function relances(jours = 3) {
  const n = Math.min(Math.max(Number(jours) || 3, 1), 90);
  return db
    .prepare(
      `SELECT * FROM urgents WHERE status = 'pending' AND classe = 'prospect'
       AND created_at < datetime('now', '-' || ? || ' days')
       ORDER BY created_at ASC LIMIT 100`,
    )
    .all(n);
}

// ---------- Digest du matin : chiffres des dernieres 24 h ----------
export function digest() {
  const nouveaux = db
    .prepare(
      `SELECT COUNT(*) AS n FROM urgents WHERE created_at >= datetime('now', '-1 day')`,
    )
    .get().n;
  const par_classe = {};
  for (const r of db
    .prepare(
      `SELECT classe, COUNT(*) AS n FROM urgents
       WHERE status = 'pending' GROUP BY classe`,
    )
    .all()) {
    par_classe[r.classe] = r.n;
  }
  const traites_7j = db
    .prepare(
      `SELECT COUNT(*) AS n FROM actions_log
       WHERE action IN ('validated', 'edited', 'rejected')
       AND created_at >= datetime('now', '-7 days')`,
    )
    .get().n;
  return {
    nouveaux_24h: nouveaux,
    en_file_par_classe: par_classe,
    traites_7j,
    relances: relances(3).length,
  };
}

// ---------- Envois programmes (valides humainement, envoi differe) ----------
// Inactif tant que ENVOI_REEL n'est pas explicitement active (voir serveur).
db.exec(`
  CREATE TABLE IF NOT EXISTS envois_programmes (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    urgent_id    TEXT NOT NULL UNIQUE,
    planifie_pour TEXT NOT NULL,
    statut       TEXT NOT NULL DEFAULT 'attente'
      CHECK (statut IN ('attente', 'envoye', 'annule', 'echec')),
    created_at   TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export function programmerEnvoi(urgent_id, planifie_pour) {
  db.prepare(
    `INSERT INTO envois_programmes (urgent_id, planifie_pour)
     VALUES (?, ?) ON CONFLICT(urgent_id) DO UPDATE SET planifie_pour = excluded.planifie_pour, statut = 'attente'`,
  ).run(urgent_id, planifie_pour);
  return db
    .prepare("SELECT * FROM envois_programmes WHERE urgent_id = ?")
    .get(urgent_id);
}

export function listEnvois(statut = null) {
  if (statut) {
    return db
      .prepare(
        "SELECT * FROM envois_programmes WHERE statut = ? ORDER BY planifie_pour ASC",
      )
      .all(statut);
  }
  return db
    .prepare(
      "SELECT * FROM envois_programmes ORDER BY planifie_pour ASC LIMIT 200",
    )
    .all();
}

export function marquerEnvoi(urgent_id, statut) {
  db.prepare("UPDATE envois_programmes SET statut = ? WHERE urgent_id = ?").run(
    statut,
    urgent_id,
  );
}
