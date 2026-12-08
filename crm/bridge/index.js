// index.js — Pont de capture (Option A)
// Formulaire front => POST /api/lead => validation => POST /api/v1/Lead (EspoCRM) => event Hermes
//
// Env attendues:
//   ESPOCRM_URL       ex: https://crm.neotechlab.tech
//   ESPOCRM_USERNAME  utilisateur API EspoCRM
//   ESPOCRM_PASSWORD  mot de passe / secret de l'utilisateur API
//   HERMES_HOOK_URL   (optionnel) webhook de notification pour Hermes

import crypto from "node:crypto";
import express from "express";
import rateLimit from "express-rate-limit";

const app = express();
app.disable("x-powered-by"); // ne pas fuiter Express/version
app.use(express.json());
// vuln-0018 : `trust proxy` numerique fait confiance au premier hop declare par
// l'appelant, donc X-Forwarded-For devient controlable par l'attaquant et le
// rate-limit saute. On ne fait confiance qu'a une adresse explicitement listee.
app.set("trust proxy", process.env.TRUSTED_PROXY_ADDR || false);

// Anti-spam sur le point d'entree public (KO audit #10)
// express-rate-limit v7+ : l'option s'appelle `limit` (`max` = ignore silencieusement)
app.use(
	"/api/lead",
	rateLimit({
		windowMs: 60_000,
		limit: 20,
		standardHeaders: true,
		// vuln-0018 : req.ip, jamais un header brut. Avec TRUSTED_PROXY_ADDR
		// renseigne, Express ne retient de X-Forwarded-For que le premier hop
		// non fiable (donc l'IP reelle du visiteur, pas la valeur ajoutee par
		// l'attaquant) ; sans lui, req.ip vaut l'adresse TCP. Prendre
		// socket.remoteAddress ferait compter tout le monde derriere Caddy sous
		// une seule cle (20 req/min pour l'humanite entiere).
		keyGenerator: (req) => req.ip,
	}),
);

// vuln-0016 : un rejet de promesse (throw synchrone dans un handler async,
// Express 4 ne le rattrape pas) ne doit plus tuer le process.
process.on("unhandledRejection", (e) => {
	console.error("unhandledRejection:", e?.message || e);
});
process.on("uncaughtException", (e) => {
	console.error("uncaughtException:", e?.message || e);
	process.exit(1); // etat indetermine : on laisse le conteneur redemarrer
});

const {
	ESPOCRM_URL = "https://crm.neotechlab.tech",
	ESPOCRM_USERNAME,
	ESPOCRM_PASSWORD,
	HERMES_HOOK_URL,
	HERMES_WEBHOOK_SECRET,
	ALLOWED_ORIGINS,
} = process.env;

if (!ESPOCRM_USERNAME || !ESPOCRM_PASSWORD) {
	console.error("ESPOCRM_USERNAME / ESPOCRM_PASSWORD manquants.");
	process.exit(1);
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Simple http client via fetch (Node 18+)
async function forwardToEspoCRM(payload) {
	// vuln-0016 : n'interpole que des chaines deja typees. Une valeur
	// non-string ferait jeter le template literal / String() et remonterait
	// en rejet de promesse non capture (Express 4).
	const message = typeof payload.message === "string" ? payload.message : "";
	const source = typeof payload.source === "string" ? payload.source : "";
	const page = typeof payload.meta?.page === "string" ? payload.meta.page : "";
	const body = {
		name: payload.name,
		emailAddress: payload.email,
		phoneNumber: payload.phone || null,
		description:
			[message, source ? `Source: ${source}` : "", page ? `Page: ${page}` : ""]
				.filter(Boolean)
				.join("\n") || null,
	};

	const res = await fetch(`${ESPOCRM_URL}/api/v1/Lead`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization:
				"Basic " +
				Buffer.from(`${ESPOCRM_USERNAME}:${ESPOCRM_PASSWORD}`).toString(
					"base64",
				),
		},
		body: JSON.stringify(body),
	});

	if (!res.ok) {
		const text = await res.text();
		throw new Error(`EspoCRM ${res.status}: ${text.slice(0, 200)}`);
	}
	return res.json();
}

async function notifyHermes(leadId, payload) {
	if (!HERMES_HOOK_URL) return;
	try {
		const body = JSON.stringify({ event: "lead.created", leadId, ...payload });
		const headers = { "Content-Type": "application/json" };
		// KO audit #13 : l'evenement sortant est signe, Hermes verifie
		// le HMAC-SHA256 (header X-Signature-256) avec le secret partage.
		if (HERMES_WEBHOOK_SECRET) {
			headers["X-Signature-256"] =
				"sha256=" +
				crypto
					.createHmac("sha256", HERMES_WEBHOOK_SECRET)
					.update(body)
					.digest("hex");
		} else {
			console.warn("HERMES_WEBHOOK_SECRET absent — evenement non signe.");
		}
		await fetch(HERMES_HOOK_URL, { method: "POST", headers, body });
	} catch (e) {
		// Non bloquant
		console.error("Hermes notify failed:", e.message);
	}
}

// KO audit #2 (CSRF) : le bridge n'utilise pas de cookies, mais on refuse
// les POST navigateur venant d'une origine non autorisee (anti-piratage
// du formulaire depuis un site tiers).
// vuln-0017 : fail-closed. Avant, ALLOWED_ORIGINS absent => tout accepte.
// Allow-list vide = aucune origine navigateur acceptee ; l'appel
// serveur-a-serveur (sans header Origin) reste permis.
const allowedOrigins = (ALLOWED_ORIGINS || "")
	.split(",")
	.map((s) => s.trim())
	.filter(Boolean);

function originAllowed(req) {
	const origin = req.get("origin");
	if (!origin) return true; // appel serveur-a-serveur, pas de Origin
	return allowedOrigins.includes(origin);
}

const str = (v, max) =>
	typeof v === "string" && v.length > 0 && v.length <= max;

app.post("/api/lead", async (req, res) => {
	if (!originAllowed(req)) {
		return res.status(403).json({ ok: false, error: "forbidden_origin" });
	}
	const p = req.body || {};

	// Validation (+ bornes, KO audit #16)
	// vuln-0016 : le type est teste AVANT toute coercion (.trim(), String()).
	// Avant, `p.name?.trim()` et `String(p.source)` jetaient sur une valeur
	// objet/tableau -> rejet de promesse non capture -> process tue.
	if (typeof p.name !== "string" || !str(p.name.trim(), 200)) {
		return res.status(422).json({ ok: false, error: "missing_name" });
	}
	if (
		typeof p.email !== "string" ||
		p.email.length > 254 ||
		!emailRegex.test(p.email)
	) {
		return res.status(400).json({ ok: false, error: "invalid_email" });
	}
	if (
		p.phone !== undefined &&
		(typeof p.phone !== "string" || !str(p.phone, 40))
	) {
		return res.status(400).json({ ok: false, error: "invalid_phone" });
	}
	if (
		p.message !== undefined &&
		(typeof p.message !== "string" || !str(p.message, 5000))
	) {
		return res.status(400).json({ ok: false, error: "invalid_message" });
	}
	if (
		p.source !== undefined &&
		(typeof p.source !== "string" || !str(p.source, 100))
	) {
		return res.status(400).json({ ok: false, error: "invalid_source" });
	}

	try {
		const result = await forwardToEspoCRM(p);
		const leadId = result?.id || result?.data?.id || null;
		await notifyHermes(leadId, p);
		return res.status(201).json({ ok: true, leadId });
	} catch (e) {
		console.error("Upstream error:", e.message);
		return res.status(502).json({ ok: false, error: "upstream_unreachable" });
	}
});

// Healthcheck
app.get("/health", (_req, res) => res.json({ ok: true }));

// vuln-0016 : filet de securite Express (doit rester apres les routes).
app.use((err, _req, res, _next) => {
	console.error("Unhandled error:", err?.message || err);
	res.status(500).json({ ok: false, error: "internal_error" });
});

const PORT = process.env.PORT || 7180;
app.listen(PORT, () => {
	console.log(`lead-bridge listening on :${PORT}`);
});
