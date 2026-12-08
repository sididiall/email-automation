// Configuration centralisée du socle
// Charge .env en premier (sans écraser les vars déjà définies par le shell)
// Toutes les valeurs viennent de l'environnement (ou .env copié depuis .env.example)
import "dotenv/config";
export const config = {
	port: Number(process.env.PORT) || 4000,
	dbPath: process.env.DB_PATH || "./data/leads.db",
	// Sync Twenty (optionnel, fail-ouvert : absent = pas de sync, le socle marche seul)
	twentyUrl: (process.env.TWENTY_URL || "").replace(/\/$/, ""),
	twentyApiKey: process.env.TWENTY_API_KEY || "",
	// vuln-0019 : allow-list d'origines pour POST /api/lead. Vide = aucune
	// origine navigateur acceptee (fail-closed) ; l'appel sans Origin
	// (serveur-a-serveur) reste permis. L'Origin n'est PAS une authentification.
	allowedOrigins: (process.env.ALLOWED_ORIGINS || "")
		.split(",")
		.map((s) => s.trim())
		.filter(Boolean),
};
