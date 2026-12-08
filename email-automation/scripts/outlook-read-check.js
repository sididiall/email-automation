// Verification read-only de la boite Outlook (Microsoft Graph).
// Usage : MS_CLIENT_ID=<id> MS_TENANT_ID=<tenant> node scripts/outlook-read-check.js consent
//         -> affiche l'URL + code device a valider dans le navigateur (consentement user requis).
// Puis  : node scripts/outlook-read-check.js check
//         -> GET /me/messages?$top=1 ($select minimal), zero ecriture, logs sans PII.
// Zero dependance : fetch natif Node 22. Refresh token stocke en local uniquement (jamais commite).
import "dotenv/config.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(dir, "..", "data");
const tokenFile = path.join(dataDir, "outlook-token.json");

const clientId = process.env.MS_CLIENT_ID || null;
const tenant = process.env.MS_TENANT_ID || "common";
const mode = process.argv[2] || "check";

if (!clientId) {
  console.error(
    "KO : MS_CLIENT_ID requis (portail Azure : inscription d'app + scope delegue Mail.Read). Voir .env.example.",
  );
  process.exit(1);
}

const mask = (s) =>
  typeof s === "string" && s.length > 4 ? `${s.slice(0, 2)}***` : "***";

if (mode === "consent") {
  const body = new URLSearchParams({
    client_id: clientId,
    scope: "Mail.Read offline_access",
  });
  const res = await fetch(
    `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/devicecode`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    },
  );
  if (!res.ok) {
    console.error(
      `KO : devicecode HTTP ${res.status} (verifier CLIENT_ID / TENANT_ID).`,
    );
    process.exit(1);
  }
  const dc = await res.json();
  console.log(
    `ACTION REQUISE : ouvrir ${dc.verification_uri} et saisir le code ${dc.user_code}`,
  );
  const deadline = Date.now() + (dc.expires_in || 300) * 1000;
  const interval = (dc.interval || 5) * 1000;
  for (;;) {
    if (Date.now() > deadline) {
      console.error(
        "KO : delai de consentement depasse, relancer la commande.",
      );
      process.exit(1);
    }
    await new Promise((r) => setTimeout(r, interval));
    const tr = await fetch(
      `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "urn:ietf:params:oauth:grant-type:device_code",
          client_id: clientId,
          device_code: dc.device_code,
        }),
      },
    );
    const tok = await tr.json();
    if (tok.error === "authorization_pending") continue;
    if (tok.error) {
      console.error(
        `KO : ${tok.error} (${tok.error_description || "sans detail"}).`,
      );
      process.exit(1);
    }
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(
      tokenFile,
      JSON.stringify({
        refresh_token: tok.refresh_token,
        obtained_at: new Date().toISOString(),
      }),
    );
    console.log(
      "OK : consentement enregistre en local (refresh token, jamais commite).",
    );
    break;
  }
  process.exit(0);
}

if (!fs.existsSync(tokenFile)) {
  console.error(
    "KO : aucun consentement local. Lancer d'abord : ... outlook-read-check.js consent",
  );
  process.exit(1);
}
const { refresh_token } = JSON.parse(fs.readFileSync(tokenFile, "utf8"));
const tr = await fetch(
  `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`,
  {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: clientId,
      refresh_token,
      scope: "Mail.Read",
    }),
  },
);
if (!tr.ok) {
  console.error(`KO : refresh HTTP ${tr.status} (re-consentement requis).`);
  process.exit(1);
}
const { access_token } = await tr.json();
const gr = await fetch(
  "https://graph.microsoft.com/v1.0/me/messages?$top=1&$select=subject,from,receivedDateTime",
  { headers: { Authorization: `Bearer ${access_token}` } },
);
if (!gr.ok) {
  console.error(
    `KO : Graph HTTP ${gr.status} (verifier le scope Mail.Read consenti).`,
  );
  process.exit(1);
}
const data = await gr.json();
const m = (data.value || [])[0] || null;
console.log(
  JSON.stringify({
    account: mask(data["@odata.context"] || null) || null,
    readable: true,
    sample: m
      ? {
          subject_len: (m.subject || "").length,
          received: m.receivedDateTime || null,
          write: false,
        }
      : null,
  }),
);
console.log("OK : lecture seule verifiee, zero ecriture.");
