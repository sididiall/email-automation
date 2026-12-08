// Notifications Telegram (point 1 : pret-a-brancher, inactif sans token).
// Inactif tant que TELEGRAM_BOT_TOKEN (+ TELEGRAM_CHAT_ID) ne sont pas poses
// (token a creer via BotFather, cote utilisateur). Aucun contenu de mail
// n'est envoye : seuls des resumes sans PII (compteurs, classe, heure)
// transitent. Token jamais loggue ni renvoye au client.
import { config } from "./config.js";

export function etatTelegram() {
  if (!config.telegramToken)
    return {
      actif: false,
      raison: "en attente du token (BotFather → TELEGRAM_BOT_TOKEN)",
    };
  if (!config.telegramChat)
    return { actif: false, raison: "en attente du chat (TELEGRAM_CHAT_ID)" };
  return { actif: true, raison: "connecte" };
}

export async function envoyerTelegram(texte) {
  const etat = etatTelegram();
  if (!etat.actif) return { ok: false, ...etat };
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(
      `https://api.telegram.org/bot${config.telegramToken}/sendMessage`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          chat_id: config.telegramChat,
          text: String(texte).slice(0, 4000),
        }),
        signal: ctrl.signal,
      },
    );
    if (!res.ok)
      return { ok: false, actif: true, raison: "telegram injoignable" };
    return { ok: true, actif: true, raison: "envoye" };
  } catch {
    return { ok: false, actif: true, raison: "telegram injoignable" };
  } finally {
    clearTimeout(t);
  }
}
