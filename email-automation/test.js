// test.js — TDD : schemas, BDD (DATA_DIR isole), maquette servie, API live.
// La page / est public/app.html (maquette OpenDesign + pont API boot()).
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.DATA_DIR = mkdtempSync(join(tmpdir(), "email-auto-test-"));
process.env.DASHBOARD_TOKEN = "test-token";
process.env.PORT = "0";
// Generation LLM desactivee en test : dotenv ne surcharge pas une var
// existante, donc "" force config.geminiKey a null (repli 503, zero reseau).
process.env.GEMINI_API_KEY = "";

const {
  decisionSchema,
  documentSchema,
  genererSchema,
  programmerSchema,
  rechercheSchema,
  rulesSchema,
  urgentSchema,
} = await import("./src/schema.js");

// schemas : whitelist stricte + nouvelles cles maquette
assert.equal(
  urgentSchema.safeParse({
    id: "m1",
    mailbox: "contact@",
    sender: "elise@client.fr",
    subject: "Demande de devis complementaire",
    classe: "prospect",
    payload: { id: "m1", expediteur: "Elise" },
  }).success,
  true,
);
assert.equal(
  urgentSchema.safeParse({
    id: "m1",
    mailbox: "contact@",
    subject: "x",
    classe: "nope",
  }).success,
  false,
);
assert.equal(decisionSchema.safeParse({ action: "validate" }).success, true);
assert.equal(decisionSchema.safeParse({ action: "send" }).success, false);
assert.deepEqual(genererSchema.safeParse({}).data, {
  ton: "neutre",
  longueur: "standard",
  langue: "fr",
});
assert.equal(genererSchema.safeParse({ ton: "x" }).success, false);
assert.equal(genererSchema.safeParse({ longueur: "detaille" }).success, true);
assert.equal(genererSchema.safeParse({ langue: "en" }).success, true);
assert.equal(genererSchema.safeParse({ langue: "de" }).success, false);
assert.equal(rechercheSchema.safeParse({ q: "devis" }).success, true);
assert.equal(rechercheSchema.safeParse({ q: "  " }).success, false);
assert.equal(
  documentSchema.safeParse({ titre: "f", contenu: "x" }).success,
  true,
);
assert.equal(documentSchema.safeParse({ contenu: "x" }).success, false);
assert.equal(
  programmerSchema.safeParse({ planifie_pour: "2030-01-01 10:00" }).success,
  true,
);
assert.equal(programmerSchema.safeParse({}).success, false);
assert.equal(
  programmerSchema.safeParse({ planifie_pour: "2030-01-01T10:00" }).success,
  false,
);
assert.equal(rulesSchema.safeParse({ notify_on: ["prospect"] }).success, true);
assert.equal(rulesSchema.safeParse({ notify_on: ["spam"] }).success, false);
assert.equal(
  rulesSchema.safeParse({
    class_rules: {
      prospect: { actif: true, mode: "contains", poids: 60, mots: ["devis"] },
    },
    vip: [{ nom: "X", domaine: "x@y.fr", motif: "test" }],
    blacklist: ["spam@x.fr"],
  }).success,
  true,
);
assert.equal(
  rulesSchema.safeParse({ class_rules: { prospect: { actif: true } } }).success,
  false,
);

// maquette : script compile, pont API present, file demarre vide (hydratation boot)
const html = readFileSync(
  new URL("./public/app.html", import.meta.url),
  "utf8",
);
assert.ok(html.includes("Envoyer vraiment ?"));
assert.ok(html.includes("function boot()"));
assert.ok(html.includes("mails:[], historique:[]"));
const script = html.split("<script>")[1].split("</script>")[0];
new Function(script.replace('"use strict";', ""));
// zero fictif : aucun nom/adresse/bloc demo ne doit revenir dans la page
const marqueursDemo = [
  "Awa Traoré",
  "Moussa Coulibaly",
  "Rokiatou Sow",
  "Ibrahima Keïta",
  "Fatoumata Diallo",
  "Kayes Agro",
  "Bamako Tech",
  "Clinique du Fleuve",
  "Bank of Africa",
  "Lycée Résidence",
  "Énergie Plus",
  "Orange Mali",
  "Groupe Faso",
  "Cabinet Diarra",
  "Sotelma",
  "win-prizes-2026",
  "bulk-mailer",
  "casino-bonus",
  "newsletter-saas",
  "var MAILS",
  "var HISTORIQUE",
  "var PJ=",
  "42 mails test",
  "Mails test analysés",
  "cahier-des-charges.pdf",
  // actions mortes / toasts mensongers : doivent avoir disparu
  "réponse 200 en 142 ms",
  "Export CSV généré (18 lignes)",
  "Nouveau brouillon proposé",
  "Brouillon proposé par l",
  "Classification IA",
  "Confiance IA",
  "Accusé de réception automatique",
  "Il y a 4 min",
  "214 mails",
  "99,2 %",
  "v1 · IA",
];
for (const m of marqueursDemo) {
  assert.ok(!html.includes(m), "fictif residuel: " + m);
}

const { default: app } = await import("./src/server.js");
await app.ready();
const base = "http://127.0.0.1";
const auth = { "x-api-key": "test-token" };
// 401 sans cle
let r = await app.inject({ method: "GET", url: "/api/stats" });
assert.equal(r.statusCode, 401);
// stats initiales + by_class
r = await app.inject({ method: "GET", url: "/api/stats", headers: auth });
assert.deepEqual(r.json(), {
  spam_deleted: 0,
  auto_handled: 0,
  pending: 0,
  by_class: {},
});
// ingestion avec payload maquette + file + validation sans envoi
const payload = {
  id: "m1",
  classe: "prospect",
  expediteur: "Elise Martin",
  adresse: "elise@client.fr",
  objet: "Devis ?",
  recu: "Il y a 1 min",
  ageMin: 1,
  boite: "contact@",
  extrait: "Devis ?",
  corps: ["Devis ?"],
  echeance: "À traiter",
  confiance: 0.9,
  priorite: 70,
  sla: { lab: "Répondre sous 8 h", ton: "j-warn" },
  pieces: 0,
  fil: 1,
  tags: [],
  assigne: "—",
  epingle: false,
  reporter: null,
  notes: "",
  entities: [],
  versions: [{ lbl: "v1 · canevas", txt: null }],
  brouillon: "Bonjour",
  sources: [],
};
r = await app.inject({
  method: "POST",
  url: "/api/urgents",
  headers: auth,
  payload: {
    id: "m1",
    mailbox: "contact@",
    sender: "elise@client.fr",
    subject: "Devis ?",
    classe: "prospect",
    draft: "Bonjour",
    payload,
  },
});
assert.equal(r.statusCode, 201);
r = await app.inject({ method: "GET", url: "/api/urgents", headers: auth });
assert.equal(r.json().length, 1);
assert.equal(r.json()[0].expediteur, "Elise Martin"); // objet mail complet servi
assert.equal(r.json()[0].brouillon, "Bonjour");
// edition du brouillon
r = await app.inject({
  method: "POST",
  url: "/api/urgents/m1",
  headers: auth,
  payload: { action: "edit", draft: "Bonjour Elise" },
});
assert.deepEqual(r.json(), { id: "m1", status: "edited", sent: false });
r = await app.inject({ method: "GET", url: "/api/urgents", headers: auth });
assert.equal(r.json().length, 0); // edited sort de la file pending
// regles class_rules round-trip
r = await app.inject({
  method: "PUT",
  url: "/api/rules",
  headers: auth,
  payload: {
    class_rules: {
      prospect: { actif: false, mode: "regex", poids: 61, mots: ["devis"] },
    },
  },
});
assert.equal(r.json().class_rules.prospect.actif, false);
assert.equal(r.json().class_rules.prospect.poids, 61);
r = await app.inject({ method: "GET", url: "/api/rules", headers: auth });
assert.deepEqual(r.json().class_rules.prospect.mots, ["devis"]);
// historique sans PII (hash + domaine, jamais l'adresse)
r = await app.inject({ method: "GET", url: "/api/history", headers: auth });
const bodies = JSON.stringify(r.json());
assert.ok(!bodies.includes("elise@client.fr"));
assert.ok(r.json().length > 0);
assert.ok(r.json()[0].date.includes("/"));
// boites : etat reel des connecteurs, jamais de fictif
r = await app.inject({ method: "GET", url: "/api/mailboxes", headers: auth });
assert.equal(r.statusCode, 200);
assert.ok(Array.isArray(r.json()));
assert.deepEqual(
  r.json().map((b) => b.id),
  ["gmail", "contact"],
);
assert.ok(
  r.json().every((b) => ["ok", "warn", "ko", "off"].includes(b.statut)),
);
// releve manuelle : 401 sans cle, 404 boite inconnue (whitelist stricte)
r = await app.inject({ method: "POST", url: "/api/sync/gmail" });
assert.equal(r.statusCode, 401);
r = await app.inject({
  method: "POST",
  url: "/api/sync/spambox",
  headers: auth,
  payload: {},
});
assert.equal(r.statusCode, 404);
assert.equal(r.json().error, "boite inconnue");
// generation : 401 sans cle, 400 parametres, 404 inconnu, 503 sans moteur
// (cle videe en tete de fichier -> repli canevas, aucun appel reseau)
r = await app.inject({ method: "POST", url: "/api/generer/m1" });
assert.equal(r.statusCode, 401);
r = await app.inject({
  method: "POST",
  url: "/api/generer/m1",
  headers: auth,
  payload: { ton: "x" },
});
assert.equal(r.statusCode, 400);
r = await app.inject({
  method: "POST",
  url: "/api/generer/nope",
  headers: auth,
  payload: {},
});
assert.equal(r.statusCode, 404);
r = await app.inject({
  method: "POST",
  url: "/api/generer/m1",
  headers: auth,
  payload: { ton: "cordial", longueur: "court" },
});
assert.equal(r.statusCode, 503);
assert.equal(r.json().error, "generation non configuree");
assert.ok(!JSON.stringify(r.json()).includes("AIza"));
// phase A : recherche plein texte (FTS5, requete securisee)
r = await app.inject({ method: "GET", url: "/api/search", headers: auth });
assert.equal(r.statusCode, 400);
r = await app.inject({
  method: "GET",
  url: "/api/search?q=Devis",
  headers: auth,
});
assert.equal(r.statusCode, 200);
assert.ok(r.json().some((m) => m.id === "m1"));
// phase A : SLA + relances + digest sur donnees reelles
r = await app.inject({ method: "GET", url: "/api/sla", headers: auth });
assert.equal(r.statusCode, 200);
assert.ok(typeof r.json().par_classe === "object");
assert.ok(Array.isArray(r.json().file_plus_7j));
r = await app.inject({ method: "GET", url: "/api/relances", headers: auth });
assert.equal(r.statusCode, 200);
assert.ok(Array.isArray(r.json()));
r = await app.inject({ method: "GET", url: "/api/digest", headers: auth });
assert.equal(r.statusCode, 200);
assert.ok(r.json().nouveaux_24h >= 1);
// phase A : base documentaire RAG (vide puis 1 doc)
r = await app.inject({ method: "GET", url: "/api/documents", headers: auth });
assert.deepEqual(r.json(), []);
r = await app.inject({
  method: "POST",
  url: "/api/documents",
  headers: auth,
  payload: { titre: "CGV", contenu: "Garantie 12 mois" },
});
assert.equal(r.statusCode, 201);
r = await app.inject({
  method: "POST",
  url: "/api/documents",
  headers: auth,
  payload: { contenu: "sans titre" },
});
assert.equal(r.statusCode, 400);
r = await app.inject({ method: "GET", url: "/api/documents", headers: auth });
assert.equal(r.json().length, 1);
assert.equal(r.json()[0].contenu, undefined); // contenu jamais liste en clair
r = await app.inject({
  method: "GET",
  url: "/api/documents/search?q=garantie",
  headers: auth,
});
assert.equal(r.json().length, 1);
// phase A : envoi programme (ENVOI_REEL off -> 503 global, gardes avant tout)
r = await app.inject({ method: "GET", url: "/api/envois", headers: auth });
assert.equal(r.json().actif, false);
assert.deepEqual(r.json().envois, []);
r = await app.inject({
  method: "POST",
  url: "/api/urgents/m1/programmer",
  headers: auth,
  payload: { planifie_pour: "2020-01-01 10:00" },
});
assert.equal(r.statusCode, 503);
r = await app.inject({
  method: "POST",
  url: "/api/urgents/m1/programmer",
  headers: auth,
  payload: { planifie_pour: "2030-01-01 10:00" },
});
assert.equal(r.statusCode, 503);
assert.equal(r.json().error, "envoi reel desactive (ENVOI_REEL=off)");
// point 1 : telegram inactif sans token (zero reseau en test)
r = await app.inject({
  method: "GET",
  url: "/api/notifications/etat",
  headers: auth,
});
assert.deepEqual(r.json().telegram.actif, false);
r = await app.inject({
  method: "POST",
  url: "/api/notifications/test",
  headers: auth,
});
assert.equal(r.statusCode, 503);
assert.equal(r.json().error, "telegram inactif (token manquant)");
r = await app.inject({ method: "GET", url: "/api/notifications/etat" });
assert.equal(r.statusCode, 401);
// point 2 : releve auto inactive par defaut (AUTO_SYNC_MINUTES=0 en test)
r = await app.inject({
  method: "GET",
  url: "/api/sync/etat",
  headers: auth,
});
assert.deepEqual(r.json().releve_auto.actif, false);
r = await app.inject({ method: "GET", url: "/api/sync/etat" });
assert.equal(r.statusCode, 401);
// page / = maquette
r = await app.inject({ method: "GET", url: "/" });
assert.equal(r.statusCode, 200);
assert.ok(r.body.includes("Envoyer vraiment ?"));
await app.close();
console.log("email-automation: all green");
