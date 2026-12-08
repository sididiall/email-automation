// OAuth Gmail via callback loopback local (Google a supprime le flow oob, d'ou l'erreur 400).
// Le client OAuth doit etre de type "Application de bureau" dans Google Cloud.
// Usage : node scripts/gmail-consent-loopback.js
//   1. ouvre l'URL affichee, autorise
//   2. le script capte le code en local, l'echange et affiche GMAIL_REFRESH_TOKEN
//   3. mettre la valeur dans .env (jamais partagee ici)
import "dotenv/config.js";
import http from "node:http";

const SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.compose",
].join(" ");
const PORT = Number(process.env.OAUTH_LOOPBACK_PORT || 53682);
const REDIRECT = `http://127.0.0.1:${PORT}/`;

const clientId = process.env.GMAIL_CLIENT_ID || null;
const clientSecret = process.env.GMAIL_CLIENT_SECRET || null;
if (!clientId || !clientSecret) {
  console.error(
    "KO : GMAIL_CLIENT_ID et GMAIL_CLIENT_SECRET requis dans .env.",
  );
  process.exit(1);
}

const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
url.searchParams.set("client_id", clientId);
url.searchParams.set("redirect_uri", REDIRECT);
url.searchParams.set("response_type", "code");
url.searchParams.set("scope", SCOPES);
url.searchParams.set("access_type", "offline");
url.searchParams.set("prompt", "consent");
console.log("Ouvre cette URL :");
console.log(url.toString());

const code = await new Promise((resolve, reject) => {
  const timer = setTimeout(
    () => reject(new Error("timeout 5 min, relance le script")),
    300000,
  );
  const server = http.createServer((req, res) => {
    const got = new URL(req.url, REDIRECT).searchParams.get("code");
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(
      got
        ? "Autorisation recue, tu peux fermer cette page."
        : "Code manquant, recommence.",
    );
    clearTimeout(timer);
    server.close(() =>
      got ? resolve(got) : reject(new Error("code absent du callback")),
    );
  });
  server.listen(PORT, "127.0.0.1");
});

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
console.log("OK : ajoute dans .env :");
console.log(`GMAIL_REFRESH_TOKEN=${data.refresh_token}`);
