// Test lecture Gmail read-only : liste les messages, lit les metadonnees d'un seul.
// Zero ecriture : uniquement des GET (labels, list, get). Aucun send/modify/delete.
// Usage : node scripts/gmail-read-check.js
// Logs sans PII : compteurs et IDs uniquement, jamais sujet ni expediteur.
import "dotenv/config.js";

const clientId = process.env.GMAIL_CLIENT_ID || null;
const clientSecret = process.env.GMAIL_CLIENT_SECRET || null;
const refresh = process.env.GMAIL_REFRESH_TOKEN || null;
if (!clientId || !clientSecret || !refresh) {
  console.error(
    "KO : GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET et GMAIL_REFRESH_TOKEN requis dans .env.",
  );
  process.exit(1);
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
    JSON.stringify({
      status: tokRes.status,
      error: tok.error || "access_token absent",
    }),
  );
  process.exit(1);
}
const auth = { Authorization: `Bearer ${tok.access_token}` };

const profile = await (
  await fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile", {
    headers: auth,
  })
).json();
const list = await (
  await fetch(
    "https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=1",
    { headers: auth },
  )
).json();
const firstId = list.messages?.[0]?.id || null;
let readable = false;
if (firstId) {
  const msg = await (
    await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${firstId}?format=metadata`,
      { headers: auth },
    )
  ).json();
  readable = Boolean(msg.id);
}
console.log(
  JSON.stringify({
    account: (profile.emailAddress || "?").replace(/^(.).*(@.*)$/, "$1***$2"),
    total: profile.messagesTotal ?? null,
    firstId,
    readable,
    write: false,
  }),
);
console.log(
  readable
    ? "OK : lecture Gmail verifiee, zero ecriture."
    : "KO : message illisible.",
);
process.exit(readable ? 0 : 1);
