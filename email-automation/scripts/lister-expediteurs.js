// Liste les expediteurs (domaine + objet) presents dans la file, pour reperer
// les messages automatiques (bots, canaux, notifications) avant purge.
// Usage : node scripts/lister-expediteurs.js [chemin-bdd]
// Sortie : mailbox, sender_domain, classe, count, echantillon d'objets.
import Database from "better-sqlite3";

const dbPath = process.argv[2] || "data/email-automation.db";
const db = new Database(dbPath, { readonly: true });
const rows = db
  .prepare(
    "SELECT mailbox, sender_domain, classe, status, COUNT(*) c FROM urgents GROUP BY mailbox, sender_domain, classe, status ORDER BY mailbox, c DESC",
  )
  .all();
for (const r of rows) {
  const sujets = db
    .prepare(
      "SELECT subject FROM urgents WHERE mailbox = ? AND sender_domain = ? AND classe = ? AND status = ? LIMIT 3",
    )
    .all(r.mailbox, r.sender_domain, r.classe, r.status)
    .map((x) => x.subject);
  console.log(JSON.stringify({ ...r, sujets }));
}
db.close();
