// OAuth Gmail least-privilege : lecture + creation de brouillons, zero envoi direct.
// Scopes : gmail.readonly + gmail.compose (creer brouillons, jamais envoyer ni supprimer).
// Usage :
//   node scripts/gmail-consent.js url            -> affiche l'URL de consentement a ouvrir
//   node scripts/gmail-consent.js code <CODE>    -> echange le code, affiche le refresh token
// Le refresh token s'affiche une fois : le mettre dans .env sous GMAIL_REFRESH_TOKEN.
import "dotenv/config.js";

const SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.compose",
].join(" ");
const REDIRECT = "urn:ietf:wg:oauth:2.0:oob";

const clientId = process.env.GMAIL_CLIENT_ID || null;
const clientSecret = process.env.GMAIL_CLIENT_SECRET || null;
if (!clientId || !clientSecret) {
  console.error(
    "KO : GMAIL_CLIENT_ID et GMAIL_CLIENT_SECRET requis dans .env.",
  );
  process.exit(1);
}

const mode = process.argv[2] || null;
if (mode === "url") {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", REDIRECT);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", SCOPES);
  url.searchParams.set("access_type", "offline");
  url.searchParams.set("prompt", "consent");
  console.log(url.toString());
} else if (mode === "code") {
  const code = process.argv[3] || null;
  if (!code) {
    console.error(
      "KO : code manquant. Usage : node scripts/gmail-consent.js code <CODE>",
    );
    process.exit(1);
  }
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: REDIRECT,
      grant_type: "authorization_code",
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.refresh_token) {
    console.error(
      "KO echange :",
      JSON.stringify({
        status: res.status,
        error: data.error || "refresh_token absent",
      }),
    );
    process.exit(1);
  }
  console.log("OK : echange reussi. Ajoute dans .env :");
  console.log(`GMAIL_REFRESH_TOKEN=${data.refresh_token}`);
} else {
  console.error("KO : mode attendu 'url' ou 'code <CODE>'.");
  process.exit(1);
}
