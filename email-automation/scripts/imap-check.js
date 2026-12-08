// Verification read-only de la boite contact@neotechlab.tech (IMAP self-hosted).
// Usage : IMAP_USER=contact@neotechlab.tech IMAP_PASS=xxx node scripts/imap-check.js
// Zero ecriture : INBOX ouverte en read-only, aucun flag modifie, aucun deplacement.
// Dependance installee uniquement au moment de l'integration : npm i imapflow
import "dotenv/config.js";

const host = process.env.IMAP_HOST || "mail.neotechlab.tech";
const port = Number(process.env.IMAP_PORT || 993);
const user = process.env.IMAP_USER || null;
const pass = process.env.IMAP_PASS || null;

if (!user || !pass) {
  console.error(
    "KO : IMAP_USER et IMAP_PASS requis (jamais en dur, env uniquement).",
  );
  process.exit(1);
}

let ImapFlow;
try {
  ({ ImapFlow } = await import("imapflow"));
} catch {
  console.error("KO : dependance manquante. Lancer : npm i imapflow");
  process.exit(1);
}

const client = new ImapFlow({
  host,
  port,
  secure: true,
  auth: { user, pass },
  logger: false,
});
await client.connect();
const status = await client.status("INBOX", { messages: true, unseen: true });
console.log(
  JSON.stringify({
    host,
    inbox: "INBOX",
    messages: status.messages,
    unseen: status.unseen,
    write: false,
  }),
);
// Dernier UID constate, sans logger sujet ni expediteur (PII).
const lock = await client.getMailboxLock("INBOX", { readonly: true });
try {
  const last = await client.fetchOne("*", { uid: true, flags: true });
  console.log(
    JSON.stringify({ lastUid: last.uid, flags: [...last.flags], write: false }),
  );
} finally {
  lock.release();
}
await client.logout();
console.log("OK : connexion read-only verifiee, zero ecriture.");
