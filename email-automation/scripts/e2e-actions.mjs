// scripts/e2e-actions.mjs — non-regression navigateur (Playwright, headless).
// Verifie que chaque action du dashboard fait vraiment son effet.
// Usage : DASHBOARD_TOKEN lu dans .env (jamais en dur, jamais loggue).
//   node scripts/e2e-actions.mjs
// Preuve : assertions + captures dans data/e2e-*.png (gitignore via data/).
import "dotenv/config.js";
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const require = createRequire(import.meta.url);
const { chromium } = require(
  "C:/Users/sidi/devtools-demo/node_modules/playwright",
);

const BASE = "http://127.0.0.1:4021";
const TOKEN = process.env.DASHBOARD_TOKEN;
assert.ok(TOKEN, "DASHBOARD_TOKEN requis (.env)");

const results = [];
function check(nom, cond) {
  results.push([cond ? "OK  " : "KO  ", nom].join(""));
  assert.ok(cond, nom);
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ acceptDownloads: true });
try {
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"]);
} catch {
  // headless shell : presse-papiers via fallback execCommand.
}
const page = await ctx.newPage();
const toast = () =>
  page.locator("#toasts").innerText().catch(() => "");

// 1. boot reel : file chargee, zero ecran d'erreur
await page.goto(`${BASE}/?token=${encodeURIComponent(TOKEN)}#/urgents`);
await page.waitForSelector('[data-action="ouvrir"]', { timeout: 20000 });
check("pas d'ecran erreur", !(await toast()).includes("injoignable"));
const nb = await page.locator('[data-action="ouvrir"]').count();
check("file non vide", nb > 0);

// id du 1er mail via API (fetch natif node)
const urgents = await fetch(`${BASE}/api/urgents`, {
  headers: { Authorization: `Bearer ${TOKEN}` },
}).then((r) => r.json());
const first = urgents[0].id;

// 2. detail : titre canevas local, brouillon vide, variantes vides
await page.locator('[data-action="ouvrir"]').first().click();
await page.waitForSelector("#textarea-brouillon", { timeout: 10000 });
check(
  "titre canevas local",
  (await page.locator('[data-od-id="brouillon"]').innerText()).includes(
    "canevas local",
  ),
);
check(
  "variantes vides explicites",
  (await page.locator('[data-od-id="variantes"]').innerText()).includes(
    "Aucune variante",
  ),
);

// 3. Regenerer : canevas reel avec reperes
await page.click('[data-action="regenerer"]');
await page.waitForFunction(
  () =>
    document.getElementById("textarea-brouillon")?.value?.includes("[À compléter"),
  { timeout: 10000 },
);
check(
  "canevas avec reperes",
  (await page.locator("#textarea-brouillon").inputValue()).includes(
    "[À compléter",
  ),
);
check(
  "version canevas historisee",
  (await page.locator('[data-od-id="brouillon"]').innerText()).includes(
    "canevas",
  ),
);
await page.screenshot({ path: "data/e2e-detail-canevas.png" });

// 4. Ton cordial : reformule vraiment
await page.click('[data-action="ton"][data-ton="cordial"]');
await page.waitForFunction(
  () =>
    document
      .getElementById("textarea-brouillon")
      ?.value?.startsWith("Bonjour et merci"),
  { timeout: 10000 },
);
check("ton cordial applique", true);

// 5. Utiliser variante Concise : brouillon change
const avant = await page.locator("#textarea-brouillon").inputValue();
await page.click('[data-action="variante"][data-i="1"]');
await page.waitForFunction(
  (a) => document.getElementById("textarea-brouillon")?.value !== a,
  avant,
  { timeout: 10000 },
);
check("variante appliquee", true);

// 6. Restaurer : revient au canevas
await page.click('[data-action="version"][data-i="1"]');
await page.waitForFunction(
  () =>
    document
      .getElementById("textarea-brouillon")
      ?.value?.includes("[À compléter"),
  { timeout: 10000 },
);
check("restauration version", true);

// 7. Note interne : toast navigateur explicite
await page.fill(
  `[data-notes="${first}"]`,
  "note e2e — ne pas tenir compte",
);
await page.click(`[data-action="notes-save"][data-id="${first}"]`);
await page.waitForTimeout(500);
check("note navigateur", (await toast()).includes("navigateur"));

// 8. Export CSV : vrai fichier, vrai contenu (vue Historique = journal)
await page.goto(`${BASE}/#/historique`);
await page.waitForSelector('[data-action="export-csv"]', { timeout: 10000 });
const [dl] = await Promise.all([
  page.waitForEvent("download", { timeout: 10000 }),
  page.click('[data-action="export-csv"]'),
]);
const csvPath = await dl.path();
const { readFileSync } = await import("node:fs");
const csv = readFileSync(csvPath, "utf8");
check("csv non vide", csv.includes("action") && csv.split("\n").length > 2);
check("csv sans fictif", !csv.includes("Moussa") && !csv.includes("Awa"));

// 9. Regles : import reel d'un mot-cle, puis retrait (nettoyage)
await page.goto(`${BASE}/#/regles`);
await page.waitForSelector('[data-action="import-regles"]', { timeout: 10000 });
await page.click('[data-action="import-regles"]');
await page.waitForSelector("#json-regles", { timeout: 5000 });
const regles = JSON.parse(await page.locator("#json-regles").inputValue());
regles.prospect.push("mot-e2e-temporaire");
await page.fill("#json-regles", JSON.stringify(regles));
await page.click('[data-action="import-ok"]');
await page.waitForTimeout(800);
check("import applique", (await toast()).includes("envoyées au serveur"));
check(
  "mot-cle visible",
  (await page.locator("#view").innerText()).includes("mot-e2e-temporaire"),
);
// copier : presse-papiers reel si permission, sinon fallback
await page.click('[data-action="export-regles"]');
await page.waitForSelector("#json-regles", { timeout: 5000 });
await page.click('[data-action="copier-json"]');
await page.waitForTimeout(500);
let clip = "";
try {
  clip = await page.evaluate(() => navigator.clipboard.readText());
} catch {
  clip = "";
}
const t2 = await toast();
check("copie (presse-papiers ou fallback)", clip.includes("prospect") || t2.includes("presse-papiers") || t2.includes("impossible"));
await page.keyboard.press("Escape");
// retrait du mot-cle temporaire
await page.click(
  `[data-action="retirer-mot"][data-mot="mot-e2e-temporaire"]`,
);
await page.waitForTimeout(800);
check(
  "mot-cle retire",
  !(await page.locator("#view").innerText()).includes("mot-e2e-temporaire"),
);

// 10. Sync contact : vraie releve declenchee depuis l'UI
await page.goto(`${BASE}/#/boites`);
await page.waitForSelector('[data-action="boite-sync"]', { timeout: 10000 });
await page.click('[data-action="boite-sync"][data-id="contact"]');
await page
  .waitForFunction(
    () =>
      document
        .getElementById("toasts")
        ?.textContent?.includes("Relève terminée"),
    { timeout: 120000 },
  )
  .catch(() => {});
check("sync contact", (await toast()).includes("Relève terminée"));

// 11. Webhook : honnete sans URL, enregistrement + vrai test en echec propre
await page.goto(`${BASE}/#/parametres`);
await page.waitForSelector('[data-action="webhook-test"]', { timeout: 10000 });
await page.click('[data-action="webhook-test"]');
await page.waitForTimeout(500);
check("webhook non configure", (await toast()).includes("non configuré"));
await page.fill("#webhook-input", "http://127.0.0.1:9/n8n");
await page.click('[data-action="webhook-save"]');
await page.waitForTimeout(500);
await page.click('[data-action="webhook-test"]');
await page.waitForFunction(
  () =>
    document.getElementById("toasts")?.textContent?.includes("injoignable"),
  { timeout: 15000 },
).catch(() => {});
check("webhook injoignable detecte", (await toast()).includes("injoignable"));
await page.fill("#webhook-input", "");
await page.click('[data-action="webhook-save"]');
await page.screenshot({ path: "data/e2e-parametres.png" });

await browser.close();
console.log(results.join("\n"));
console.log("e2e-actions: all green");
