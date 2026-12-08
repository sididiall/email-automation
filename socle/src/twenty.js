// Sync socle → Twenty CRM (adaptateur minimal, fail-ouvert)
// Crée une fiche `people` par lead. Twenty KO ou non configuré =
// lead quand même persisté localement, status 'error'/'new'.
// Pattern repris de docgen/src/twenty.js (Bearer + /rest/<objet>).
import { config } from "./config.js";

export function splitName(name) {
	const parts = String(name).trim().split(/\s+/);
	const [first, ...rest] = parts;
	return { firstName: first || "", lastName: rest.join(" ") || undefined };
}

export function isTwentyConfigured() {
	return Boolean(config.twentyUrl && config.twentyApiKey);
}

export async function createPerson(lead, fetchFn = fetch) {
	const { firstName, lastName } = splitName(lead.name);
	const body = {
		name: { firstName, ...(lastName ? { lastName } : {}) },
		emails: { primaryEmail: lead.email },
	};
	if (lead.phone) body.phones = { primaryPhoneNumber: lead.phone };
	const res = await fetchFn(`${config.twentyUrl}/rest/people`, {
		method: "POST",
		headers: {
			Authorization: `Bearer ${config.twentyApiKey}`,
			"Content-Type": "application/json",
		},
		body: JSON.stringify(body),
	});
	if (!res.ok) {
		const text = await res.text();
		throw new Error(`Twenty ${res.status}: ${text.slice(0, 200)}`);
	}
	const data = await res.json();
	const person = data?.data ? Object.values(data.data)[0] : data;
	return person?.id;
}

// ponytail: pas de retry auto ni de création de Note pour le message, ajouter quand le besoin arrive
