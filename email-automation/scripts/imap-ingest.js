// Ingere les derniers mails contact@neotechlab.tech (IMAP self-hosted) dans la file.
// Lecture seule cote IMAP (mailbox ouverte en readonly, aucun flag modifie).
// Classification par mots-cles FR, fallback "autre" (meme table que gmail-ingest).
// Usage : node scripts/imap-ingest.js [N=27] [--reset]
// --reset purge les lignes contact:* (urgents + actions liees) avant de reingere.
// Idempotent sans flag : id = "contact:<messageId>", doublons ignores.
// Ecrit data/contact.json (adresse masquee, total, horodatage) pour /api/mailboxes.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

await import("dotenv/config.js");

const args = process.argv.slice(2);
const N = Math.min(Number(args.find((a) => !a.startsWith("--")) || 27), 50);
const RESET = args.includes("--reset");
const PORT = Number(process.env.PORT || 4021);
const apiKey = process.env.DASHBOARD_TOKEN || null;
const host = process.env.IMAP_HOST || "mail.neotechlab.tech";
const port = Number(process.env.IMAP_PORT || 993);
const user = process.env.IMAP_USER || null;
const pass = process.env.IMAP_PASS || null;
if (!apiKey || !user || !pass) {
  console.error("KO : DASHBOARD_TOKEN, IMAP_USER/IMAP_PASS requis dans .env.");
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

function parseAddr(a) {
  if (!a) return { nom: "inconnu", adresse: "" };
  const adresse = a.address || "";
  return {
    nom: a.name || adresse.split("@")[0] || "inconnu",
    adresse,
  };
}

function mask(email) {
  return String(email || "").replace(/^(.).*(@.*)$/, "$1***$2");
}

function stripHtml(s) {
  return String(s || "")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(
      /&(amp|lt|gt|quot|apos);/g,
      (m, e) => ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" })[e] || m,
    )
    .replace(/\s+/g, " ")
    .trim();
}

function findTextPart(node) {
  if (!node) return null;
  if (node.type === "text/plain" && (node.size || 0) < 200000) return node.part;
  for (const child of node.childNodes || []) {
    const found = findTextPart(child);
    if (found) return found;
  }
  return null;
}

// Pieces jointes reelles (ImapFlow bodyStructure) : filename non vide,
// inline ignore (images du corps). Stockees sous data/pieces/ (gitignore
// via data/). Garde : 10 Mo max par mail, nom assaini.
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
  for (const child of node.childNodes || []) {
    const nom =
      child.disposition?.params?.filename || child.parameters?.name || "";
    if (
      nom &&
      child.disposition?.type !== "inline" &&
      !(child.type === "text" && !child.disposition)
    )
      acc.push({ part: child.part, nom });
    listerPartsPJ(child, acc);
  }
  return acc;
}

const { ImapFlow } = await import("imapflow");
const client = new ImapFlow({
  host,
  port,
  secure: true,
  auth: { user, pass },
  logger: false,
});
// Incident connexion en fin de releve (fetch en vol au logout) : l'evenement
// 'error' sans listener ferait crasher le process malgre le try/catch.
client.on("error", () => {});
await client.connect();
const lock = await client.getMailboxLock("INBOX", { readonly: true });
const api = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${apiKey}`,
};
const here = dirname(fileURLToPath(import.meta.url));
try {
  if (RESET) {
    const { default: Database } = await import("better-sqlite3");
    const d = new Database(join(here, "..", "data", "email-automation.db"));
    d.prepare("DELETE FROM actions_log WHERE urgent_id LIKE 'contact:%'").run();
    const r = d.prepare("DELETE FROM urgents WHERE id LIKE 'contact:%'").run();
    d.close();
    console.log(JSON.stringify({ reset: r.changes }));
  }

  const status = await client.status("INBOX", { messages: true });
  const total = status.messages || 0;
  const start = Math.max(1, total - N + 1);
  const pending = await (
    await fetch(`http://127.0.0.1:${PORT}/api/urgents`, { headers: api })
  ).json();
  const known = new Set(pending.map((u) => u.id));
  let lus = 0;
  let inserted = 0;
  if (total > 0) {
    for await (const msg of client.fetch(`${start}:*`, {
      envelope: true,
      bodyStructure: true,
    })) {
      lus++;
      const env = msg.envelope || {};
      const from = parseAddr((env.from || [])[0]);
      const subject = env.subject || "(sans objet)";
      const stable = env.messageId
        ? env.messageId.replace(/^<|>$/g, "")
        : `uid-${msg.uid}`;
      const id = `contact:${stable}`;
      if (known.has(id)) continue;
      let extrait = "";
      try {
        const part = findTextPart(msg.bodyStructure);
        if (part) {
          let raw = "";
          for await (const chunk of client.download(String(msg.seq), part, {
            partial: [0, 4000],
          }))
            raw += chunk.toString("utf8");
          extrait = stripHtml(raw).slice(0, 300);
        }
      } catch {
        extrait = "";
      }
      // Releve des pieces jointes reelles (telechargees, stockees localement).
      const pieces = [];
      try {
        const dirPJ = join(here, "..", "data", "pieces");
        let total = 0;
        let idx = 0;
        for (const pj of listerPartsPJ(msg.bodyStructure, [])) {
          const chunks = [];
          for await (const chunk of client.download(String(msg.seq), pj.part))
            chunks.push(chunk);
          const buf = Buffer.concat(chunks);
          if (total + buf.length > PJ_MAX_OCTETS) continue;
          total += buf.length;
          const fichier = `contact-${msg.uid}-${idx}-${nomSauf(pj.nom)}`;
          mkdirSync(dirPJ, { recursive: true });
          writeFileSync(join(dirPJ, fichier), buf);
          pieces.push({ nom: pj.nom, taille: buf.length, fichier });
          idx++;
        }
      } catch {
        // Releve PJ impossible : file sans pieces, jamais bloquant.
      }
      const classe = classify(`${subject} ${extrait}`);
      const mail = {
        id,
        classe,
        expediteur: from.nom,
        adresse: from.adresse,
        objet: subject,
        recu: env.date ? new Date(env.date).toISOString() : "",
        ageMin: 0,
        boite: "contact",
        extrait,
        corps: [extrait || subject],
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
      };
      const res = await fetch(`http://127.0.0.1:${PORT}/api/urgents`, {
        method: "POST",
        headers: api,
        body: JSON.stringify({
          id,
          mailbox: "contact",
          sender: from.adresse,
          subject,
          classe,
          payload: mail,
        }),
      });
      if (res.status === 201) inserted++;
      else console.error("KO insert", id, res.status);
    }
  }

  writeFileSync(
    join(here, "..", "data", "contact.json"),
    JSON.stringify({
      adresse: mask(user),
      total,
      at: new Date().toISOString(),
    }),
  );
  console.log(JSON.stringify({ lus, inseres: inserted, total }));
} finally {
  lock.release();
  try {
    await client.logout();
  } catch {
    // Connexion déjà fermée par release() : rien à faire.
  }
}
