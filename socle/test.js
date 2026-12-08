// Rejoue les PoC de l'audit Strix sur socle (vuln-0019, vuln-0020).
// Lance `node src/server.js` sur un port de test et une base temporaire.
// Usage : node test.js
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PORT = 4461;
const BASE = `http://127.0.0.1:${PORT}`;
const ALLOWED = "https://neotechlab.tech";

const child = spawn(process.execPath, ["src/server.js"], {
	env: {
		...process.env,
		PORT: String(PORT),
		DB_PATH: join(mkdtempSync(join(tmpdir(), "socle-test-")), "leads.db"),
		ALLOWED_ORIGINS: ALLOWED,
		// Twenty desactive : le test ne doit pas sortir du reseau.
		TWENTY_URL: "",
		TWENTY_API_KEY: "",
	},
	stdio: ["ignore", "pipe", "pipe"],
});

let childLog = "";
child.stdout.on("data", (d) => (childLog += d));
child.stderr.on("data", (d) => (childLog += d));

const post = (body, headers = {}) =>
	fetch(`${BASE}/api/lead`, {
		method: "POST",
		headers: { "content-type": "application/json", ...headers },
		body: typeof body === "string" ? body : JSON.stringify(body),
	});

const VALID = { name: "Jean Dupont", email: "jean@example.com" };

try {
	// Attente du demarrage.
	for (let i = 0; i < 60; i++) {
		try {
			const r = await fetch(`${BASE}/health`);
			if (r.ok) break;
		} catch {
			/* pas encore pret */
		}
		await new Promise((r) => setTimeout(r, 250));
		if (i === 59) throw new Error("serveur non demarre");
	}

	// vuln-0020 : une valeur non-string ne doit plus faire un 500.
	for (const bad of [{ a: 1 }, [1, 2], 42, true, null]) {
		const r = await post({ ...VALID, name: bad });
		assert.equal(r.status, 400, `name=${JSON.stringify(bad)} -> ${r.status}`);
		assert.ok(Array.isArray((await r.json()).errors));
	}
	for (const [field, bad] of [
		["page", { toString: null }],
		["page", [1]],
		["referrer", { toString: null }],
		["phone", { x: 1 }],
		["message", []],
		["source", { a: 1 }],
	]) {
		const r = await post({ ...VALID, [field]: bad });
		assert.equal(
			r.status,
			400,
			`${field}=${JSON.stringify(bad)} -> ${r.status}`,
		);
	}

	// Corps absent / non-objet : 400, jamais 500.
	assert.equal((await post("")).status, 400, "corps vide");
	assert.equal((await post("null")).status, 400, "corps null");

	// vuln-0019 : allow-list fail-closed, plus de comparaison Origin/Host.
	const evil = await post(VALID, { origin: "https://evil.example" });
	assert.equal(evil.status, 403, "origin inconnue");
	assert.equal((await evil.json()).error, "forbidden_origin");

	const okOrigin = await post(VALID, { origin: ALLOWED });
	assert.equal(okOrigin.status, 201, "origin autorisee");
	assert.equal((await okOrigin.json()).ok, true);

	const noOrigin = await post(VALID);
	assert.equal(noOrigin.status, 201, "sans Origin (serveur-a-serveur)");

	// Le process a survecu a tous les payloads hostiles.
	const health = await fetch(`${BASE}/health`);
	assert.equal(health.status, 200, "process vivant");

	assert.ok(
		!/Cannot convert object|is not a function/.test(childLog),
		childLog,
	);
	console.log("ok");
} finally {
	child.kill();
}
