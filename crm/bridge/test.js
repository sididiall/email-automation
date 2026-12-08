// Rejoue les PoC Strix sur le bridge (vuln-0016 / 0017).
// Le bridge doit rester vivant apres chaque payload hostile, et refuser les
// origines navigateur non listees.
//
//   node test.js
//
// ESPOCRM_URL pointe sur un port mort : la validation doit trancher AVANT
// tout appel amont, donc les reponses attendues sont 4xx, jamais 502.

import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const PORT = 4460;
const BASE = `http://127.0.0.1:${PORT}`;
const OK_ORIGIN = "https://neotechlab.tech";

const child = spawn(process.execPath, ["index.js"], {
	env: {
		...process.env,
		PORT: String(PORT),
		ESPOCRM_URL: "http://127.0.0.1:1", // jamais joignable
		ESPOCRM_USERNAME: "test",
		ESPOCRM_PASSWORD: "test",
		ALLOWED_ORIGINS: OK_ORIGIN,
	},
	stdio: ["ignore", "pipe", "pipe"],
});
let logs = "";
child.stdout.on("data", (d) => (logs += d));
child.stderr.on("data", (d) => (logs += d));

const post = (body, headers = {}) =>
	fetch(`${BASE}/api/lead`, {
		method: "POST",
		headers: { "Content-Type": "application/json", ...headers },
		body: JSON.stringify(body),
	});

// attend que le port reponde
for (let i = 0; i < 100; i++) {
	try {
		const r = await fetch(`${BASE}/health`);
		if (r.ok) break;
	} catch {
		await new Promise((r) => setTimeout(r, 100));
	}
}

const valid = { name: "Jean Dupont", email: "jean@example.com" };

// --- vuln-0016 : coercions qui tuaient le process -------------------------
// vecteur 1 : name non-string -> `p.name?.trim` n'existe pas
for (const bad of [{ a: 1 }, [1, 2], 42, true, null]) {
	const r = await post({ ...valid, name: bad });
	assert.equal(r.status, 422, `name=${JSON.stringify(bad)} -> ${r.status}`);
}
// vecteur 2 : source dont toString jette -> `String(p.source)` jette
const r1 = await post({ ...valid, source: { toString: null } });
assert.equal(r1.status, 400);
assert.equal((await r1.json()).error, "invalid_source");
// vecteur 3 : message / phone non-string
assert.equal((await post({ ...valid, message: [] })).status, 400);
assert.equal((await post({ ...valid, phone: { x: 1 } })).status, 400);
// le sink description ne doit plus interpoler de non-string
assert.equal(
	(await post({ ...valid, message: "ok", meta: { page: { toString: null } } }))
		.status,
	502, // page non-string -> ignoree, l'appel amont part et echoue
);

// --- le process est toujours debout ---------------------------------------
const health = await fetch(`${BASE}/health`);
assert.equal(health.status, 200, "le bridge a survecu aux payloads hostiles");
assert.equal((await health.json()).ok, true);

// --- vuln-0017 : allow-list fail-closed -----------------------------------
const evil = await post(valid, { Origin: "https://evil.example" });
assert.equal(evil.status, 403);
assert.equal((await evil.json()).error, "forbidden_origin");
// origine listee : passe le filtre (echoue plus loin, sur l'amont)
assert.notEqual((await post(valid, { Origin: OK_ORIGIN })).status, 403);
// serveur-a-serveur (pas d'Origin) : toujours permis
assert.notEqual((await post(valid)).status, 403);

// --- vuln-0018 : X-Forwarded-For tournant ne doit pas donner du quota ------
// Avant le correctif (trust proxy 1 + cle par defaut sur req.ip), chaque valeur
// d'XFF creait un compteur neuf : 30 requetes passaient. Ici le quota de la
// fenetre (20) doit rester global.
let nonThrottled = 0;
let throttled = 0;
for (let i = 0; i < 30; i++) {
	const r = await post(valid, { "X-Forwarded-For": `203.0.113.${i + 1}` });
	if (r.status === 429) throttled++;
	else nonThrottled++;
}
assert.ok(throttled >= 1, "X-Forwarded-For tournant contourne le rate-limit");
assert.ok(
	nonThrottled <= 20,
	`${nonThrottled} requetes acceptees pour une limite de 20/min`,
);

assert.ok(!logs.includes("unhandledRejection"), `rejet non capture:\n${logs}`);

child.kill();
console.log("ok");
