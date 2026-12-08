// Ingere les derniers mails Gmail dans la file des urgents (BDD locale).
// Lecture seule cote Gmail (GET uniquement). Classification par mots-cles FR,
// fallback "autre" en attendant le classifier LLM (phase S3).
// Usage : node scripts/gmail-ingest.js [N=20] [--reset]
// --reset purge les lignes gmail:* (urgents + actions liees) avant de reingere.
// Idempotent sans flag : id = "gmail:<messageId>", doublons ignores.
// Ecrit data/gmail.json (adresse masquee, total, horodatage) pour /api/mailboxes.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

await import("dotenv/config.js");

const args = process.argv.slice(2);
const N = Math.min(Number(args.find((a) => !a.startsWith("--")) || 20), 50);
const RESET = args.includes("--reset");
const PORT = Number(process.env.PORT || 4021);
const apiKey = process.env.DASHBOARD_TOKEN || null;
const clientId = process.env.GMAIL_CLIENT_ID || null;
const clientSecret = process.env.GMAIL_CLIENT_SECRET || null;
const refresh = process.env.GMAIL_REFRESH_TOKEN || null;
if (!apiKey || !clientId || !clientSecret || !refresh) {
  console.error(
    "KO : DASHBOARD_TOKEN, GMAIL_CLIENT_ID/SECRET/REFRESH_TOKEN requis dans .env.",
  );
  process.exit(1);
}

const RULES = [
  ["facture", ["facture", "paiement", "impayé", "impaye", "invoice"]],
  [
    "expiration",
    [
      "expire",
      "expiration",
      "échéance",
      "echeance",
      "renouvellement",
      "renouveler",
      "deadline",
    ],
  ],
  [
    "incident",
    [
      "bug",
      "panne",
      "incident",
      "erreur",
      "urgent",
      "problème",
      "probleme",
      "down",
      "hors ligne",
    ],
  ],
  [
    "prospect",
    [
      "devis",
      "proposition",
      "contact",
      "collaboration",
      "partenariat",
      "demo",
      "démo",
      "tarif",
    ],
  ],
];
function classify(text) {
  const t = text.toLowerCase();
  for (const [classe, mots] of RULES)
    if (mots.some((m) => t.includes(m))) return classe;
  return "autre";
}

const PRIORITE = {
  incident: 90,
  expiration: 75,
  facture: 65,
  prospect: 60,
  autre: 40,
};
const ECHEANCE = {
  incident: "À traiter en priorité",
  expiration: "Échéance à vérifier",
  facture: "Paiement à vérifier",
  prospect: "Réponse attendue",
  autre: "À traiter",
};

function parseFrom(raw) {
  const m = String(raw || "").match(/^(.*)<([^<>]+)>$/);
  if (m)
    return { nom: m[1].trim().replace(/^"|"$/g, ""), adresse: m[2].trim() };
  const adresse = String(raw || "").trim();
  return { nom: adresse.split("@")[0] || "inconnu", adresse };
}

function mask(email) {
  return String(email || "").replace(/^(.).*(@.*)$/, "$1***$2");
}

// Pieces jointes reelles : telechargees depuis Gmail, stockees sous data/pieces/
// (gitignore via data/). Garde : 10 Mo max par mail, nom assaini, inline ignore.
const PJ_MAX_OCTETS = 10 * 1024 * 1024;
function nomSauf(nom) {
  return (
    String(nom || "piece-jointe")
      .split(/[\\/]/)
      .pop()
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(0, 120) || "piece-jointe"
  );
}
function listerPartsPJ(node, acc) {
  if (!node) return acc;
  for (const p of node.parts || []) {
    if (p.filename && p.body && p.body.attachmentId) acc.push(p);
    listerPartsPJ(p, acc);
  }
  return acc;
}

const tokRes = await fetch("https://oauth2.googleapis.com/token", {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refresh,
    grant_type: "refresh_token",
  }),
});
const tok = await tokRes.json();
if (!tokRes.ok || !tok.access_token) {
  console.error(
    "KO refresh :",
    JSON.stringify({ status: tokRes.status, error: tok.error || "?" }),
  );
  process.exit(1);
}
const g = { Authorization: `Bearer ${tok.access_token}` };
const api = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${apiKey}`,
};

const profile = await (
  await fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile", {
    headers: g,
  })
).json();

if (RESET) {
  const { default: Database } = await import("better-sqlite3");
  const here = dirname(fileURLToPath(import.meta.url));
  const d = new Database(join(here, "..", "data", "email-automation.db"));
  d.prepare("DELETE FROM actions_log WHERE urgent_id LIKE 'gmail:%'").run();
  const r = d.prepare("DELETE FROM urgents WHERE id LIKE 'gmail:%'").run();
  d.close();
  console.log(JSON.stringify({ reset: r.changes }));
}

const list = await (
  await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${N}`,
    { headers: g },
  )
).json();
const pending = await (
  await fetch(`http://127.0.0.1:${PORT}/api/urgents`, { headers: api })
).json();
const known = new Set(pending.map((u) => u.id));
let inserted = 0;
for (const m of list.messages || []) {
  const id = `gmail:${m.id}`;
  if (known.has(id)) continue;
  // NB : metadataHeaders doit être répété (un paramètre par header).
  // En un seul paramètre "From,Subject,Date", Gmail retourne headers: [].
  const q = new URLSearchParams({ format: "metadata" });
  for (const hname of ["From", "Subject", "Date"])
    q.append("metadataHeaders", hname);
  const fullRes = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?${q}`,
    { headers: g },
  );
  if (!fullRes.ok) {
    console.error("KO lecture", id, fullRes.status);
    continue;
  }
  const full = await fullRes.json();
  const h = Object.fromEntries(
    (full.payload?.headers || []).map((x) => [
      x.name.toLowerCase(),
      x.value || "",
    ]),
  );
  const from = parseFrom(h.from);
  const subject = h.subject || "(sans objet)";
  const classe = classify(`${subject} ${full.snippet || ""}`);
  // Releve des pieces jointes (format full separe : headers deja lus ci-dessus).
  const pieces = [];
  try {
    const fullPJ = await (
      await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=full`,
        { headers: g },
      )
    ).json();
    const here0 = dirname(fileURLToPath(import.meta.url));
    const dirPJ = join(here0, "..", "data", "pieces");
    let total = 0;
    let idx = 0;
    for (const p of listerPartsPJ(fullPJ.payload, [])) {
      const att = await (
        await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}/attachments/${p.body.attachmentId}`,
          { headers: g },
        )
      ).json();
      if (!att.data) continue;
      const buf = Buffer.from(
        String(att.data).replace(/-/g, "+").replace(/_/g, "/"),
        "base64",
      );
      if (total + buf.length > PJ_MAX_OCTETS) continue;
      total += buf.length;
      const fichier = `gmail-${m.id}-${idx}-${nomSauf(p.filename)}`;
      mkdirSync(dirPJ, { recursive: true });
      writeFileSync(join(dirPJ, fichier), buf);
      pieces.push({ nom: p.filename, taille: buf.length, fichier });
      idx++;
    }
  } catch {
    // Boite sans PJ ou releve impossible : file sans pieces, jamais bloquant.
  }
  const mail = {
    id,
    classe,
    expediteur: from.nom,
    adresse: from.adresse,
    objet: subject,
    recu: h.date || "",
    ageMin: 0,
    boite: "gmail",
    extrait: full.snippet || "",
    corps: [full.snippet || subject],
    echeance: ECHEANCE[classe],
    confiance: 0.6,
    priorite: PRIORITE[classe],
    sla: { lab: "À traiter", ton: "j-ok" },
    pieces,
    fil: 1,
    tags: classe === "autre" ? [] : [classe],
    assigne: "—",
    epingle: false,
    reporter: null,
    notes: "",
    entities: [],
    versions: [{ lbl: "v1 · canevas", txt: null }],
    brouillon: "",
    sources: [],
    gmailId: m.id,
  };
  const body = {
    id,
    mailbox: "gmail",
    sender: from.adresse,
    subject,
    classe,
    payload: mail,
  };
  const res = await fetch(`http://127.0.0.1:${PORT}/api/urgents`, {
    method: "POST",
    headers: api,
    body: JSON.stringify(body),
  });
  if (res.status === 201) inserted++;
  else console.error("KO insert", id, res.status);
}

const here = dirname(fileURLToPath(import.meta.url));
writeFileSync(
  join(here, "..", "data", "gmail.json"),
  JSON.stringify({
    adresse: mask(profile.emailAddress),
    total: profile.messagesTotal ?? null,
    at: new Date().toISOString(),
  }),
);
console.log(
  JSON.stringify({ lus: (list.messages || []).length, inseres: inserted }),
);
