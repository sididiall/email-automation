// Configuration centralisee email-automation.
// Fail-fast : aucun demarrage sans DASHBOARD_TOKEN (jamais de dashboard ouvert).
// Charge .env local (gitignore, jamais commite) pour le dev/demonstration.
import "dotenv/config.js";

export const config = {
  port: Number(process.env.PORT || 4021),
  apiKey: process.env.DASHBOARD_TOKEN || null,
  dataDir: process.env.DATA_DIR || "data",
  // Generation LLM (bouton Regenerer) : optionnel. Sans cle -> 503 et le
  // client bascule sur le canevas local. Cle jamais logguee ni renvoyee.
  geminiKey: process.env.GEMINI_API_KEY || null,
  geminiModel: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  // Envoi reel (Gmail drafts.send / SMTP) : INACTIF par defaut. Ne passe a
  // "on" que sur ordre explicite de l'utilisateur (action irreversible).
  envoiReel: (process.env.ENVOI_REEL || "off").toLowerCase() === "on",
  // Notifications Telegram : inactif sans TELEGRAM_BOT_TOKEN (a creer via BotFather).
  telegramToken: process.env.TELEGRAM_BOT_TOKEN || null,
  telegramChat: process.env.TELEGRAM_CHAT_ID || null,
  // Releve automatique : 0 = manuel (defaut), sinon minutes entre deux releves.
  autoSyncMinutes: Math.max(0, Number(process.env.AUTO_SYNC_MINUTES || 0)),
};
