// Serveur dashboard email-automation (miroir tickets/src/server.js).
// Fastify + rate-limit + zod + SQLite. Auth : X-Api-Key ou Bearer (curl/scripts).
// GET /health, / et /favicon.ico ouverts ; tout le reste exige la cle.
// La page / est la maquette OpenDesign (public/app.html) branchée sur l'API.
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { basename, dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import rateLimit from "@fastify/rate-limit";
import Fastify from "fastify";
import { config } from "./config.js";
import {
  addDocument,
  addUrgent,
  digest,
  getRules,
  getUrgentRow,
  listDocuments,
  listEnvois,
  listHistory,
  listPending,
  logAction,
  marquerEnvoi,
  programmerEnvoi,
  relances,
  saveDraft,
  searchDocuments,
  searchUrgents,
  setRules,
  slaStats,
  stats,
  transition,
} from "./db.js";
import {
  decisionSchema,
  documentSchema,
  genererSchema,
  programmerSchema,
  rechercheSchema,
  rulesSchema,
  urgentSchema,
} from "./schema.js";
import { envoyerTelegram, etatTelegram } from "./telegram.js";

const app = Fastify({
  logger: {
    serializers: {
      req(request) {
        const raw = request.raw || request;
        return {
          method: raw.method,
          url: (raw.url || "").split("?")[0],
          remoteAddress: request.ip,
        };
      },
    },
  },
});

if (!config.apiKey) {
  app.log.error("DASHBOARD_TOKEN manquant — refuse de demarrer sans secret.");
  process.exit(1);
}

await app.register(rateLimit, { max: 100, timeWindow: "1 minute" });

const OPEN_GET = new Set(["/health", "/", "/favicon.ico"]);
app.addHook("preHandler", async (request, reply) => {
  const url = (request.url || "").split("?")[0];
  if (request.method === "GET" && OPEN_GET.has(url)) return;
  const apiKey = request.headers["x-api-key"] || "";
  const auth = request.headers.authorization || "";
  if (apiKey !== config.apiKey && auth !== `Bearer ${config.apiKey}`) {
    reply.code(401);
    return reply.send({ ok: false, error: "non autorise" });
  }
});

app.addHook("onSend", async (request, reply) => {
  const url = request.url || "";
  if (url === "/" || url.startsWith("/api/")) {
    reply.header("Cache-Control", "no-store");
  }
});

app.get("/health", async () => ({ ok: true, uptime: process.uptime() }));

// Ligne BDD -> objet mail formel maquette (public/app.html, var MAILS).
// Payload JSON = objet complet ; repli minimal pour les lignes n8n sans payload.
function toMailObject(row) {
  if (row.payload) {
    try {
      const obj = JSON.parse(row.payload);
      if (row.draft !== null && row.draft !== undefined)
        obj.brouillon = row.draft;
      return obj;
    } catch {
      // Payload corrompu : repli minimal ci-dessous.
    }
  }
  const local = (row.sender_domain || "inconnu").split("@")[0] || "inconnu";
  return {
    id: row.id,
    classe: row.classe,
    expediteur: local,
    adresse: `…@${row.sender_domain || "?"}`,
    objet: row.subject,
    recu: row.created_at,
    ageMin: 0,
    boite: row.mailbox,
    extrait: row.subject,
    corps: [row.subject],
    echeance: "À traiter",
    confiance: 0.5,
    priorite: 50,
    sla: { lab: "À traiter", ton: "j-ok" },
    pieces: 0,
    fil: 1,
    tags: [],
    assigne: "—",
    epingle: false,
    reporter: null,
    notes: "",
    entities: [],
    versions: [{ lbl: "v1 · canevas", txt: null }],
    brouillon: row.draft || "",
    sources: [],
  };
}

const ACTION_LABELS = {
  queued: "Reçu",
  validated: "Validé",
  edited: "Modifié",
  rejected: "Rejeté",
  sent: "Envoyé",
  spam_deleted: "Supprimé (spam)",
};

function shortMailbox(mailbox = "") {
  return mailbox.replace(/@.*/, "") || mailbox;
}

// Journal sans PII : expéditeur = hash court + domaine, jamais l'adresse.
function toHistoryEntry(h) {
  const date = (h.created_at || "")
    .replace(/^(\d{4})-(\d{2})-(\d{2}) /, "$3/$2 ")
    .replace(/:\d\d$/, "");
  const hash = h.urgent_id
    ? (getUrgentRow(h.urgent_id)?.sender_hash || "").slice(0, 4)
    : "";
  const exp = hash
    ? `${hash}…@${h.sender_domain || "?"}`
    : `…@${h.sender_domain || "?"}`;
  const classe = h.urgent_id ? getUrgentRow(h.urgent_id)?.classe || null : null;
  const boite = h.urgent_id
    ? shortMailbox(getUrgentRow(h.urgent_id)?.mailbox)
    : "—";
  return {
    date: date || h.created_at,
    action: ACTION_LABELS[h.action] || h.action,
    classe,
    exp,
    boite,
    delai: "< 1 min",
    op: h.op || "dashboard",
  };
}

app.get("/api/stats", async () => {
  const base = stats();
  const by_class = {};
  for (const row of listPending()) {
    by_class[row.classe] = (by_class[row.classe] || 0) + 1;
  }
  return { ...base, by_class };
});

app.get("/api/urgents", async () => listPending().map(toMailObject));

// Ingestion n8n (triage) : ajoute un urgent en file. Jamais d'envoi ici.
app.post(
  "/api/urgents",
  { config: { rateLimit: { max: 60, timeWindow: "1 minute" } } },
  async (request, reply) => {
    const parsed = urgentSchema.safeParse(request.body || {});
    if (!parsed.success) {
      reply.code(400);
      return { ok: false, error: "payload invalide" };
    }
    try {
      const doc = addUrgent(parsed.data);
      logAction(doc.id, "queued", doc.sender_domain);
      reply.code(201);
      return { ok: true, urgent: doc };
    } catch {
      reply.code(409);
      return { ok: false, error: "doublon" };
    }
  },
);

// Decision : valider/editer/rejeter. Valider reste en file (sent:false) ;
// l'envoi reel exige la 2e confirmation cote UI puis le connecteur dedie.
app.post(
  "/api/urgents/:id",
  { config: { rateLimit: { max: 20, timeWindow: "1 minute" } } },
  async (request, reply) => {
    const parsed = decisionSchema.safeParse(request.body || {});
    if (!parsed.success) {
      reply.code(400);
      return { ok: false, error: "payload invalide" };
    }
    const found = getUrgentRow(request.params.id);
    if (!found) {
      reply.code(404);
      return { ok: false, error: "urgent introuvable" };
    }
    try {
      const status =
        parsed.data.action === "validate"
          ? "validated"
          : parsed.data.action === "reject"
            ? "rejected"
            : "edited";
      const doc = transition(request.params.id, status, parsed.data.draft);
      return { id: doc.id, status: doc.status, sent: false };
    } catch {
      reply.code(422);
      return { ok: false, error: "transition interdite" };
    }
  },
);

app.get("/api/rules", async () => getRules());

app.put("/api/rules", async (request, reply) => {
  const parsed = rulesSchema.safeParse(request.body || {});
  if (!parsed.success) {
    reply.code(400);
    return { ok: false, error: "payload invalide" };
  }
  return setRules(parsed.data);
});

app.get("/api/history", async (request) =>
  listHistory(request.query?.limit).map(toHistoryEntry),
);

// Recherche plein texte (objet, domaine, brouillon). Lecture seule.
app.get("/api/search", async (request, reply) => {
  const parsed = rechercheSchema.safeParse(request.query || {});
  if (!parsed.success) {
    reply.code(400);
    return { ok: false, error: "requete invalide" };
  }
  return searchUrgents(parsed.data.q, parsed.data.limit).map(toMailObject);
});

// Telechargement piece jointe reelle (fichier stocke par les ingests).
// Gardes : id existant, index valide, nom strict, confinement au dossier.
// Rien du contenu n'est loggue (nom de fichier = PII potentielle).
const TYPES_PJ = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  txt: "text/plain; charset=utf-8",
  csv: "text/csv; charset=utf-8",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  zip: "application/zip",
  eml: "message/rfc822",
};
app.get("/api/pieces-jointes/:id/:idx", async (request, reply) => {
  const found = getUrgentRow(request.params.id);
  if (!found) {
    reply.code(404);
    return { ok: false, error: "urgent introuvable" };
  }
  let pieces = [];
  try {
    const obj = JSON.parse(found.payload || "{}");
    if (Array.isArray(obj.pieces)) pieces = obj.pieces;
  } catch {
    pieces = [];
  }
  const pj = pieces[Number(request.params.idx)];
  if (!pj || typeof pj.fichier !== "string") {
    reply.code(404);
    return { ok: false, error: "piece introuvable" };
  }
  if (pj.fichier !== basename(pj.fichier)) {
    reply.code(404);
    return { ok: false, error: "piece introuvable" };
  }
  const dir = resolve(config.dataDir, "pieces");
  const chemin = resolve(dir, pj.fichier);
  if (!chemin.startsWith(dir + sep) || !existsSync(chemin)) {
    reply.code(404);
    return { ok: false, error: "piece introuvable" };
  }
  const ext = extname(pj.fichier).slice(1).toLowerCase();
  reply.header("Content-Type", TYPES_PJ[ext] || "application/octet-stream");
  reply.header(
    "Content-Disposition",
    `attachment; filename*=UTF-8''${encodeURIComponent(pj.nom || pj.fichier)}`,
  );
  reply.header("Content-Length", statSync(chemin).size);
  return reply.send(createReadStream(chemin));
});

// SLA : delais moyens de traitement par classe + file de plus de 7 jours.
app.get("/api/sla", async () => slaStats());

// Relances : prospects sans reponse depuis N jours (defaut 3).
app.get("/api/relances", async (request) =>
  listPending()
    .filter((r) => relances(request.query?.jours).some((x) => x.id === r.id))
    .map(toMailObject),
);

// Digest : chiffres des dernieres 24 h pour la carte du matin.
app.get("/api/digest", async () => digest());

// Notifications Telegram : etat reel + test sans PII (message de test seul).
app.get("/api/notifications/etat", async () => ({ telegram: etatTelegram() }));

app.post("/api/notifications/test", async (request, reply) => {
  const etat = etatTelegram();
  if (!etat.actif) {
    reply.code(503);
    return { ok: false, error: "telegram inactif (token manquant)" };
  }
  const now = new Date();
  const jj = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const mi = String(now.getMinutes()).padStart(2, "0");
  return envoyerTelegram(
    `Test notification dashboard email-automation — ${jj}/${mm} ${hh}:${mi}.`,
  );
});

// Base documentaire (RAG) : vide tant qu'aucun document n'est fourni.
app.get("/api/documents", async () => listDocuments());

app.post("/api/documents", async (request, reply) => {
  const parsed = documentSchema.safeParse(request.body || {});
  if (!parsed.success) {
    reply.code(400);
    return { ok: false, error: "document invalide" };
  }
  const doc = addDocument(parsed.data);
  reply.code(201);
  return {
    ok: true,
    document: {
      id: doc.id,
      titre: doc.titre,
      source: doc.source,
      taille: doc.contenu.length,
      created_at: doc.created_at,
    },
  };
});

app.get("/api/documents/search", async (request, reply) => {
  const parsed = rechercheSchema.safeParse(request.query || {});
  if (!parsed.success) {
    reply.code(400);
    return { ok: false, error: "requete invalide" };
  }
  return searchDocuments(parsed.data.q, 5).map((d) => ({
    id: d.id,
    titre: d.titre,
    source: d.source,
    extrait: d.contenu.slice(0, 500),
  }));
});

// Envois programmes : INACTIFS tant que ENVOI_REEL n'est pas a "on".
// La validation humaine reste obligatoire avant toute programmation.
app.get("/api/envois", async (reply) => {
  if (!config.envoiReel) return { actif: false, envois: [] };
  return { actif: true, envois: listEnvois() };
});

app.post("/api/urgents/:id/programmer", async (request, reply) => {
  if (!config.envoiReel) {
    reply.code(503);
    return { ok: false, error: "envoi reel desactive (ENVOI_REEL=off)" };
  }
  const parsed = programmerSchema.safeParse(request.body || {});
  if (!parsed.success) {
    reply.code(400);
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "date invalide",
    };
  }
  const found = getUrgentRow(request.params.id);
  if (!found) {
    reply.code(404);
    return { ok: false, error: "urgent introuvable" };
  }
  if (found.status === "pending" || !found.draft) {
    reply.code(422);
    return { ok: false, error: "validez d'abord un brouillon non vide" };
  }
  const date = new Date(parsed.data.planifie_pour.replace(" ", "T"));
  if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) {
    reply.code(400);
    return { ok: false, error: "la date doit etre dans le futur" };
  }
  return {
    ok: true,
    envoi: programmerEnvoi(found.id, parsed.data.planifie_pour),
  };
});

// Releve manuelle d'une boite (vue Boites, bouton Synchroniser).
// Whitelist stricte : seuls les scripts d'ingest versionnes sont lancables.
// Zero PII logguee : on ne retient que les compteurs chiffres du script.
const SYNC_SCRIPTS = { gmail: "gmail-ingest.js", contact: "imap-ingest.js" };
const execFileAsync = promisify(execFile);
async function releverBoite(box) {
  const script = SYNC_SCRIPTS[box];
  if (!script) return { ok: false, error: "boite inconnue" };
  try {
    const { stdout } = await execFileAsync(
      "node",
      [join(dirname(fileURLToPath(import.meta.url)), "..", "scripts", script)],
      { timeout: 120000 },
    );
    const lines = String(stdout || "")
      .trim()
      .split("\n");
    const last = JSON.parse(lines[lines.length - 1]);
    return {
      ok: true,
      box,
      lus: last.lus ?? null,
      inseres: last.inseres ?? null,
    };
  } catch (err) {
    // Le script a pu ecrire son JSON final avant un incident de fermeture
    // (ex: IMAP). Si les compteurs sont presents, la releve a reussi.
    try {
      const lines = String(err?.stdout || "")
        .trim()
        .split("\n");
      const last = JSON.parse(lines[lines.length - 1]);
      if (typeof last.lus === "number") {
        return { ok: true, box, lus: last.lus, inseres: last.inseres ?? null };
      }
    } catch {
      // Pas de JSON exploitable : echec reel ci-dessous.
    }
    return { ok: false, error: "releve echouee" };
  }
}
app.post(
  "/api/sync/:box",
  { config: { rateLimit: { max: 5, timeWindow: "1 minute" } } },
  async (request, reply) => {
    const res = await releverBoite(request.params.box);
    if (!res.ok && res.error === "boite inconnue") {
      reply.code(404);
      return res;
    }
    if (!res.ok) {
      reply.code(502);
      return res;
    }
    return res;
  },
);

// Releve automatique planifiee (point 2 : scheduler).
// Inactif par defaut (AUTO_SYNC_MINUTES=0) : le bouton Synchroniser reste
// la seule releve. Quand > 0, les deux boites sont relevees a cet intervalle,
// sequentiellement, avec verrou anti-chevauchement. Une releve ratee est
// logguee (compteurs seuls) et n'arrete jamais le planificateur.
const etatReleve = {
  actif: false,
  minutes: 0,
  derniere: null,
  prochaine: null,
  en_cours: false,
};
app.get("/api/sync/etat", async () => ({ releve_auto: { ...etatReleve } }));
async function passeReleveAuto() {
  if (etatReleve.en_cours) return;
  etatReleve.en_cours = true;
  try {
    for (const box of Object.keys(SYNC_SCRIPTS)) {
      const res = await releverBoite(box);
      app.log.info({ box, lus: res.lus ?? null, inseres: res.inseres ?? null });
    }
    etatReleve.derniere = new Date().toISOString();
    etatReleve.prochaine = new Date(
      Date.now() + etatReleve.minutes * 60000,
    ).toISOString();
  } catch (err) {
    app.log.error({ msg: "releve auto echouee" });
  } finally {
    etatReleve.en_cours = false;
  }
}

// Generation d'un brouillon par LLM (bouton Regenerer).
// Sans cle GEMINI_API_KEY -> 503 et le client bascule sur le canevas local.
// La cle n'est jamais logguee ni renvoyee ; le prompt contient l'objet et
// l'extrait du mail (compte Gemini de l'utilisateur, ses propres mails).
// Le draft est persiste via saveDraft : statut et historique inchanges.
const GENERER_TON = {
  formel: "formel (vouvoiement, formules de politesse complètes)",
  neutre: "neutre et professionnel",
  cordial: "cordial et chaleureux, sans familiarité",
};
const GENERER_LONGUEUR = {
  court: "3 à 4 phrases maximum",
  standard: "un paragraphe de contexte puis la réponse",
  detaille: "réponse complète et structurée",
};
app.post(
  "/api/generer/:id",
  { config: { rateLimit: { max: 10, timeWindow: "1 minute" } } },
  async (request, reply) => {
    const parsed = genererSchema.safeParse(request.body || {});
    if (!parsed.success) {
      reply.code(400);
      return { ok: false, error: "parametres invalides" };
    }
    const found = getUrgentRow(request.params.id);
    if (!found) {
      reply.code(404);
      return { ok: false, error: "urgent introuvable" };
    }
    if (!config.geminiKey) {
      reply.code(503);
      return { ok: false, error: "generation non configuree" };
    }
    const mail = toMailObject(found);
    const lang = parsed.data.langue;
    const prompt =
      lang === "en"
        ? "You are the Neotech Lab assistant. Write a professional reply in English to the e-mail below.\n" +
          `Detected class: ${mail.classe}. Tone: ${GENERER_TON[parsed.data.ton]}. Length: ${GENERER_LONGUEUR[parsed.data.longueur]}.\n` +
          `Received subject: ${mail.objet}\n` +
          `Received excerpt: ${mail.extrait || mail.objet}\n` +
          "Rules: answer the message content precisely; never invent prices, dates, references or commitments — if information is missing, propose a call instead of inventing; end with the signature « Neotech Lab ».\n" +
          "Reply with ONLY the draft text, no quotes or comments."
        : "Tu es l'assistant de Neotech Lab. Rédige une réponse professionnelle en français à l'e-mail ci-dessous.\n" +
          `Classe détectée : ${mail.classe}. Ton : ${GENERER_TON[parsed.data.ton]}. Longueur : ${GENERER_LONGUEUR[parsed.data.longueur]}.\n` +
          `Objet du message reçu : ${mail.objet}\n` +
          `Extrait du message reçu : ${mail.extrait || mail.objet}\n` +
          "Règles : réponds précisément au contenu du message ; n'invente aucun prix, date, référence ou engagement chiffré — si une information manque, propose un créneau d'échange au lieu d'inventer ; termine par la signature « Neotech Lab ».\n" +
          "Réponds UNIQUEMENT avec le texte du brouillon, sans guillemets ni commentaires.";
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 60000);
      let res;
      try {
        res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${config.geminiModel}:generateContent?key=${config.geminiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.7, maxOutputTokens: 800 },
            }),
            signal: controller.signal,
          },
        );
      } finally {
        clearTimeout(timer);
      }
      if (!res.ok) {
        reply.code(502);
        return { ok: false, error: "moteur indisponible" };
      }
      const data = await res.json();
      const text = (data.candidates?.[0]?.content?.parts || [])
        .map((p) => p.text || "")
        .join("")
        .trim();
      if (!text) {
        reply.code(502);
        return { ok: false, error: "reponse vide du moteur" };
      }
      const draft = text.slice(0, 5000);
      saveDraft(found.id, draft);
      app.log.info({ id: found.id, chars: draft.length }, "brouillon genere");
      return { ok: true, id: found.id, draft, moteur: config.geminiModel };
    } catch {
      reply.code(502);
      return { ok: false, error: "generation echouee" };
    }
  },
);

// Etat reel des connecteurs (vue Boites). Gmail depuis data/gmail.json
// (ecrit par scripts/gmail-ingest.js), contact depuis data/contact.json
// (ecrit par scripts/imap-ingest.js).
function readBoxState(name) {
  try {
    return JSON.parse(
      readFileSync(
        join(
          dirname(fileURLToPath(import.meta.url)),
          "..",
          "data",
          `${name}.json`,
        ),
        "utf8",
      ),
    );
  } catch {
    return null;
  }
}
function readGmailState() {
  return readBoxState("gmail");
}

app.get("/api/mailboxes", async () => {
  const gm = readGmailState();
  const classRules = getRules().class_rules || {};
  const actives = Object.values(classRules).filter((r) => r && r.actif).length;
  const box = (b) => ({
    sync: "—",
    interval: "—",
    volume7j: 0,
    total: 0,
    spam: 0,
    auto: 0,
    erreur: "—",
    regles: actives,
    ...b,
  });
  const gmailSync = gm?.at
    ? new Date(gm.at).toLocaleString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
  const ct = readBoxState("contact");
  const contactSync = ct?.at
    ? new Date(ct.at).toLocaleString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
  return [
    gm
      ? box({
          id: "gmail",
          libelle: "Gmail",
          adresse: gm.adresse,
          match: "gmail",
          statut: "ok",
          sync: gmailSync,
          interval: "manuel",
          imap: "Gmail API · OAuth2",
          volume7j: 0,
          total: gm.total ?? 0,
        })
      : box({
          id: "gmail",
          libelle: "Gmail",
          adresse: "—",
          statut: "off",
          imap: "Gmail API · OAuth2",
        }),
    box(
      ct
        ? {
            id: "contact",
            libelle: "Contact général",
            adresse: ct.adresse,
            match: "contact",
            statut: "ok",
            sync: contactSync,
            interval: "manuel",
            imap: "IMAP · read-only",
            volume7j: 0,
            total: ct.total ?? 0,
          }
        : {
            id: "contact",
            libelle: "Contact général",
            adresse: "contact@neotechlab.tech",
            statut: "off",
            imap: "IMAP · mot de passe applicatif",
          },
    ),
  ];
});

const APP_HTML = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "..", "public", "app.html"),
  "utf8",
);

app.get("/", async (_request, reply) => {
  reply.type("text/html; charset=utf-8");
  return APP_HTML;
});

app.listen({ port: config.port, host: "0.0.0.0" }, (err) => {
  if (err) {
    app.log.error(err);
    process.exit(1);
  }
  if (config.autoSyncMinutes > 0) {
    etatReleve.actif = true;
    etatReleve.minutes = config.autoSyncMinutes;
    etatReleve.prochaine = new Date(
      Date.now() + config.autoSyncMinutes * 60000,
    ).toISOString();
    setInterval(() => {
      passeReleveAuto();
    }, config.autoSyncMinutes * 60000);
  }
});

export default app;
