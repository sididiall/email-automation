// Supprime les blocs de donnees demo morts et vide les constantes fictives
// affichees par public/app.html. Idempotent. Usage: node scripts/strip-demo-data.js
import fs from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const file = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "public",
  "app.html",
);
let s = fs.readFileSync(file, "utf8");
const avant = s.length;

const dropBlock = (name) => {
  const re = new RegExp("\\n  var " + name + " = \\[[\\s\\S]*?\\];", "");
  if (!re.test(s)) {
    console.log("absent: " + name);
    return;
  }
  s = s.replace(re, "\n  var " + name + " = [];");
  console.log("vide: " + name);
};

// Blocs morts (aucune reference) : supprimes entierement avec leur commentaire.
const dropDead = (name, withComment) => {
  const re = new RegExp(
    withComment + "\\s*var " + name + " = \\[[\\s\\S]*?\\n  \\];",
    "",
  );
  if (!re.test(s)) {
    console.log("absent: " + name);
    return;
  }
  s = s.replace(re, "");
  console.log("supprime: " + name);
};

dropDead("MAILS", "/\\* ---------- Données de démo ---------- \\*/");
dropDead("HISTORIQUE", "");
["ACTIVITE", "CONTACTS", "ECHEANCES", "NOTIFS", "SERIE", "PERF_CLASSE"].forEach(
  dropBlock,
);

// HOURLY tient sur une ligne.
if (/var HOURLY = \[.+\];/.test(s)) {
  s = s.replace(/var HOURLY = \[.+\];/, "var HOURLY = [];");
  console.log("vide: HOURLY");
} else {
  console.log("absent: HOURLY");
}

// Webhook n8n invente : valeur vide, la vue Parametres affiche "Non configure".
if (s.includes("webhook:'https://n8n.neotechlab.tech/webhook/")) {
  s = s.replace(/webhook:'https:[^']*'/, "webhook:''");
  console.log("vide: PARAMS.webhook");
} else {
  console.log("absent: PARAMS.webhook");
}

fs.writeFileSync(file, s);
console.log("avant=" + avant + " apres=" + s.length);
