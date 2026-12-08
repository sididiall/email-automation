// Seed BDD depuis design/mockup.html (données de démo validées par la maquette).
// Idempotent : ignore les ids déjà présents. Usage : DASHBOARD_TOKEN=... node scripts/seed-from-mockup.js
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const mockup = readFileSync(join(here, "..", "design", "mockup.html"), "utf8");

// Extrait un littéral JS (objet/tableau) après une ancre, en respectant strings/comments.
function extractLiteral(src, anchor, open, close) {
  const start = src.indexOf(anchor);
  if (start === -1) throw new Error(`ancre introuvable: ${anchor}`);
  let i = src.indexOf(open, start);
  if (i === -1) throw new Error(`ouvrant introuvable après: ${anchor}`);
  let depth = 0;
  let str = null; // quote char or null
  let lineComment = false;
  let tplDepth = -1;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    const next = src[j + 1];
    if (lineComment) {
      if (c === "\n") lineComment = false;
      continue;
    }
    if (str) {
      if (c === "\\") {
        j++;
        continue;
      }
      if (c === str) str = null;
      continue;
    }
    if (c === "/" && next === "/") {
      lineComment = true;
      j++;
      continue;
    }
    if (c === '"' || c === "'") {
      str = c;
      continue;
    }
    if (c === "`") {
      str = c;
      tplDepth = depth;
      continue;
    }
    if (c === open) depth++;
    else if (c === close) {
      depth--;
      if (depth === 0) return src.slice(i, j + 1);
    }
  }
  throw new Error(`fermant introuvable pour: ${anchor}`);
}

const evalLiteral = (code) => Function(`"use strict"; return (${code});`)();

const MAILS = evalLiteral(extractLiteral(mockup, "var MAILS = [", "[", "]"));
const REGLES = evalLiteral(extractLiteral(mockup, "var REGLES = {", "{", "}"));
const HISTORIQUE = evalLiteral(
  extractLiteral(mockup, "var HISTORIQUE = [", "[", "]"),
);
const VIP = evalLiteral(extractLiteral(mockup, "var VIP = [", "[", "]"));
const BLACKLIST = evalLiteral(
  extractLiteral(mockup, "var BLACKLIST = [", "[", "]"),
);

const { addUrgent, getRules, getUrgentRow, listHistory, logAction, setRules } =
  await import("../src/db.js");

let mails = 0;
for (const m of MAILS) {
  if (getUrgentRow(m.id)) continue;
  addUrgent({
    id: m.id,
    mailbox: m.boite,
    sender: m.adresse,
    subject: m.objet,
    classe: m.classe,
    draft: m.brouillon,
    payload: m,
  });
  mails++;
}

// Règles de classes + VIP + blacklist (vue Règles live).
const rules = getRules();
if (!rules.class_rules) {
  setRules({
    class_rules: Object.fromEntries(
      Object.entries(REGLES).map(([k, r]) => [
        k,
        {
          actif: !!r.actif,
          mode: r.mode,
          poids: Number(r.poids) || 0,
          mots: [...r.mots],
        },
      ]),
    ),
    vip: VIP.map((v) => ({ nom: v.nom, domaine: v.domaine, motif: v.motif })),
    blacklist: [...BLACKLIST],
  });
}

// Historique démo → actions_log (jamais d'adresse en clair, domaine seul).
// Idempotent : ne sème que si le journal est vide. urgent_id relié par adresse.
let hist = 0;
if (listHistory(1).length === 0) {
  const byAdresse = new Map(MAILS.map((m) => [m.adresse.toLowerCase(), m.id]));
  for (const h of [...HISTORIQUE].reverse()) {
    const domain = (h.exp.split("@")[1] || "").toLowerCase();
    logAction(
      byAdresse.get(h.exp.toLowerCase()) || null,
      h.action,
      domain || null,
      h.op || "dashboard",
    );
    hist++;
  }
}

console.log(
  `seed OK: ${mails} mails, historique +${hist}, règles ${rules.class_rules ? "déjà présentes" : "créées"}`,
);
