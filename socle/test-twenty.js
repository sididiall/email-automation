// Check runnable minimal : splitName + createPerson (fetch mocké, pas de réseau)
// Hermétique : vide les vars AVANT l'import dynamique pour que dotenv ne
// recharge pas le vrai .env du dossier (les vars définies, même vides, gagnent).
import assert from "node:assert/strict";
import test from "node:test";

process.env.TWENTY_URL = "";
process.env.TWENTY_API_KEY = "";
const { createPerson, isTwentyConfigured, splitName } = await import(
	"./src/twenty.js"
);

test("splitName : premier mot / reste", () => {
	assert.deepEqual(splitName("Jean Dupont Martin"), {
		firstName: "Jean",
		lastName: "Dupont Martin",
	});
	assert.deepEqual(splitName("Awa"), { firstName: "Awa", lastName: undefined });
});

test("isTwentyConfigured : false sans env", () => {
	assert.equal(isTwentyConfigured(), false);
});

test("createPerson : POST /rest/people + payload composites", async () => {
	let seen;
	const fakeFetch = async (url, opts) => {
		seen = { url, opts };
		return {
			ok: true,
			json: async () => ({ data: { createPerson: { id: "p-1" } } }),
		};
	};
	const id = await createPerson(
		{ name: "Jean Dupont", email: "jean@x.com", phone: "+22370000000" },
		fakeFetch,
	);
	assert.equal(id, "p-1");
	assert.ok(seen.url.endsWith("/rest/people"));
	assert.equal(seen.opts.method, "POST");
	assert.ok(seen.opts.headers.Authorization.startsWith("Bearer "));
	const body = JSON.parse(seen.opts.body);
	assert.deepEqual(body.name, { firstName: "Jean", lastName: "Dupont" });
	assert.deepEqual(body.emails, { primaryEmail: "jean@x.com" });
	assert.deepEqual(body.phones, { primaryPhoneNumber: "+22370000000" });
});

test("createPerson : throw sur Twenty KO", async () => {
	const fakeFetch = async () => ({
		ok: false,
		status: 401,
		text: async () => "nope",
	});
	await assert.rejects(
		() => createPerson({ name: "A", email: "a@b.co" }, fakeFetch),
		/Twenty 401/,
	);
});
