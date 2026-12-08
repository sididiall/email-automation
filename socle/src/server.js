// Mini-endpoint d'ingestion de leads (socle neotechlab - local)
// POST /api/lead : valide et persiste un lead en SQLite.
// Le schéma est aligné sur le contrat du futur pont EspoCRM/Hermes.

import { readFileSync } from "node:fs";
import rateLimit from "@fastify/rate-limit";
import Fastify from "fastify";
import { config } from "./config.js";
import { createLead, markSync } from "./db.js";
import { createPerson, isTwentyConfigured } from "./twenty.js";

const app = Fastify({ logger: true });

await app.register(rateLimit, { max: 100, timeWindow: "1 minute" });

// Règles de validation (KO audit #16 : bornes + email strict)
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const str = (v, max) =>
	typeof v === "string" && v.length > 0 && v.length <= max;
function validateLead(body) {
	const errors = [];
	// vuln-0020 : POST sans corps JSON -> body undefined, et la lecture de
	// body.name plus bas jetait (500). On sort tout de suite.
	if (!body || typeof body !== "object") {
		errors.push("body: doit être un objet");
		return errors;
	}
	// vuln-0020 : le type est teste AVANT .trim()/String(). Avant, un objet
	// jetait ici (name.trim is not a function / Cannot convert object to
	// primitive value) et remontait en 500.
	if (typeof body.name !== "string" || !str(body.name.trim(), 200))
		errors.push("name: requis");
	if (
		!body.email ||
		typeof body.email !== "string" ||
		body.email.length > 254 ||
		!emailRegex.test(body.email)
	)
		errors.push("email: requis et valide");
	if (
		body.phone !== undefined &&
		body.phone !== null &&
		(typeof body.phone !== "string" || !str(body.phone, 40))
	)
		errors.push("phone: 40 caracteres max");
	if (
		body.message !== undefined &&
		body.message !== null &&
		(typeof body.message !== "string" || !str(body.message, 5000))
	)
		errors.push("message: 5000 caracteres max");
	if (
		body.source !== undefined &&
		body.source !== null &&
		(typeof body.source !== "string" || !str(body.source, 100))
	)
		errors.push("source: 100 caracteres max");
	// vuln-0020 : page / referrer n'etaient pas valides du tout, donc stockes
	// en `[object Object]` apres coercion.
	if (
		body.page !== undefined &&
		body.page !== null &&
		(typeof body.page !== "string" || !str(body.page, 500))
	)
		errors.push("page: 500 caracteres max");
	if (
		body.referrer !== undefined &&
		body.referrer !== null &&
		(typeof body.referrer !== "string" || !str(body.referrer, 500))
	)
		errors.push("referrer: 500 caracteres max");
	if (
		body.consent !== undefined &&
		typeof body.consent !== "number" &&
		typeof body.consent !== "boolean"
	)
		errors.push("consent: doit être un boolean ou 0/1");
	return errors;
}

app.post(
	"/api/lead",
	{ config: { rateLimit: { max: 20, timeWindow: "1 minute" } } },
	async (request, reply) => {
		// KO audit #2 : le formulaire est servi same-origin (GET /), on
		// refuse les POST navigateur venant d'une autre origine.
		// vuln-0019 : on comparait Origin a Host — Host est controle par
		// l'appelant, donc la comparaison ne prouvait rien (elle comparait la
		// requete a elle-meme). Allow-list explicite, fail-closed.
		// Rappel : l'Origin n'est pas une authentification.
		const origin = request.headers.origin;
		if (origin && !config.allowedOrigins.includes(origin)) {
			reply.code(403);
			return { ok: false, error: "forbidden_origin" };
		}
		const errors = validateLead(request.body);
		if (errors.length > 0) {
			reply.code(400);
			return { ok: false, errors };
		}

		const body = request.body;
		const lead = {
			name: body.name.trim().slice(0, 200),
			email: body.email.trim().toLowerCase().slice(0, 254),
			phone: body.phone ? body.phone.slice(0, 40) : null,
			source: body.source ? body.source.slice(0, 100) : null,
			message: body.message ? body.message.slice(0, 5000) : null,
			page: body.page ? body.page.slice(0, 500) : null,
			referrer: body.referrer ? body.referrer.slice(0, 500) : null,
			consent: body.consent ? 1 : 0,
		};

		const created = createLead(lead);
		// Sync Twenty best-effort : un échec ne bloque jamais la capture locale
		let sync = "disabled";
		if (isTwentyConfigured()) {
			try {
				const twentyId = await createPerson(created);
				markSync(created.id, "synced", twentyId || null);
				sync = "synced";
			} catch (err) {
				app.log.warn({ err: err.message }, "sync Twenty échouée");
				markSync(created.id, "error");
				sync = "error";
			}
		}
		reply.code(201);
		return { ok: true, lead: created, sync };
	},
);

app.get("/", async (_request, reply) => {
	// Interface de test : formulaire de lead servi en statique (fichier unique)
	const html = readFileSync(
		new URL("../web/index.html", import.meta.url),
		"utf8",
	);
	reply.type("text/html").send(html);
});

app.get("/health", async () => ({ ok: true, uptime: process.uptime() }));

app.listen({ port: config.port, host: "0.0.0.0" }, (err) => {
	if (err) {
		app.log.error(err);
		process.exit(1);
	}
});
