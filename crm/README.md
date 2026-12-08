# EspoCRM — Déploiement VPS neotechlab

## Stack

- **App** : `espocrm/espocrm:latest` (PHP 8.3, Apache)
- **DB** : `mariadb:latest`
- **Reverse-proxy + TLS** : `caddy:latest` (Let's Encrypt auto)
- **Domaine** : `crm.neotechlab.tech` → A record `72.61.193.251`
- **Host** : VPS Hostinger `root@72.61.193.251`

docker-mailserver n'occupe que les ports mail (smtp 25/587/465, imap 993, pop3 995) → les ports 80/443 sont libres pour Caddy.

---

## 1. Pré-requis sur le VPS

```bash
# Vérifier docker + compose
docker --version
docker compose version
```

Si compose v2 absent :

```bash
apt update
apt install -y docker-compose-plugin
```

## 2. Transfert des fichiers

Depuis la machine locale vers le VPS :

```bash
scp -r neotechlab/crm/* root@72.61.193.251:/opt/espocrm/
```

## 3. Env & secrets

Sur le VPS :

```bash
cd /opt/espocrm
cp .env.example .env

# Générer de vrais secrets
export DB_ROOT_PASSWORD=$(openssl rand -base64 32)
export DB_PASSWORD=$(openssl rand -base64 32)
export ESPOCRM_ADMIN_PASSWORD=$(openssl rand -base64 20)
```

Éditer `.env` et remplacer les 3 valeurs `CHANGE_ME_*`.

## 4. Démarrage

```bash
cd /opt/espocrm
docker compose up -d

# Suivre les logs
docker compose logs -f espocrm
```

## 5. DNS

Sur hPanel (ou via API hostinger_domains côté MCP) :

- `crm.neotechlab.tech` → A `72.61.193.251`

Caddy obtient automatiquement le certificat Let's Encrypt dès que le DNS propage.

## 6. Vérification

```bash
curl -I https://crm.neotechlab.tech
# Attendu : 200 (ou 302 vers /) — pas d'erreur SSL
```

Se connecter à `https://crm.neotechlab.tech` avec `ESPOCRM_ADMIN_USERNAME` / `ESPOCRM_ADMIN_PASSWORD`.

---

## 7. Activation API REST (pour la capture Option A)

EspoCRM expose une API REST native JWT + Basic Auth.

### Créer un utilisateur API

1. Admin → **Users** → **Create User**.
2. Role : `admin` (ou un rôle custom avec accès `Lead` `create` + `read`).
3. Type : `api` (ou `admin` avec `authMethod=Api`).
4. Noter l'**API Key** et le **Secret** (l'utilisateur API a un login `userName` + `password`).

### Endpoints pertinents pour la capture

```http
POST https://crm.neotechlab.tech/api/v1/Lead
Authorization: Basic base64(userName:password)
Content-Type: application/json

{
  "name": "Nom du prospect",
  "emailAddress": "prospect@example.com",
  "phoneNumber": "+33...",
  "description": "Provenance: [formulaire originel]"
}
```

### Créer un Webhook (optionnel, pour pousser vers Hermes à la création)

1. Admin → **Workflows** → **Create**.
2. Trigger : `After record created`, Entity : `Lead`.
3. Action : `HTTP request` vers le bridge Hermes (ex: `https://hermes.neotechlab.tech/lead-created`) avec body JSON du lead.

---

## 8. Contrat du mini-endpoint de capture (Option A)

Le site neotechlab poste vers un endpoint léger, qui forward vers l'API EspoCRM.

```
POST /lead
Content-Type: application/json

{
  "name": "string          [requis]",
  "email": "string         [requis, valide email]",
  "phone": "string|null    [optionnel, E.164 inspire]",
  "source": "string        [optionnel, ex: 'contact-form', 'landing-demo']",
  "message": "string|null  [optionnel]",
  "meta": {
    "page": "/contact",
    "referrer": "https://...",
    "consent": true
  }
}
```

### Réponse

```http
201 Created
{ "ok": true, "leadId": "<espocrm-lead-id>" }
```

### Erreurs

```http
400 { "ok": false, "error": "invalid_email" }
422 { "ok": false, "error": "missing_name" }
502 { "ok": false, "error": "upstream_unreachable" }
```

### Logique implémentée

1. Valider `name` + `email` (regex + vérifier domaine).
2. Mapper le payload vers l'objet EspoCRM (`name`→`name`, `email`→`emailAddress`, etc.).
3. `POST /api/v1/Lead` avec Basic Auth (via un petit service Node/Docker, ex. port `:7180`, non exposé publiquement ou derrière Caddy sur un path `/api`).
4. En cas de succès → `201` + id retourné ; en cas de 4xx/5xx EspoCRM → `502`.
5. **Wash pour Hermes** : optionnel, émettre un event `lead.created` sur le bus (webhook) pour que Hermes enrichisse / route le lead.

### Lancement du mini-endpoint

Le mini-endpoint est un service séparé (Node.js + Express, ou Cloudflare Worker). Il tourne soit :

- **Sur le VPS** en conteneur Docker (Caddy le route sur `/api`), soit
- **Sur Supabase Edge Function** `dhkmtnvdftzuswgpnbts` (plus léger, pas de serveur à maintenir) — recommandé pour MVP.

### Lancement du mini-endpoint (sur le VPS, recommandé MVP)

Le pont `bridge/` est déjà écrit. Il tourne en conteneur Docker derrière Caddy sur `/api`.

1. Assurer la présence de `docker-compose.override.yml` (auto-chargé par compose).
2. Fusionner `Caddyfile.override` avec le `Caddyfile` principal (même bloc serveur).
3. Renseigner `.env` :
   ```
   ESPOCRM_API_USERNAME=admin            # utilisateur API créé en section 7
   ESPOCRM_API_PASSWORD=<secret>
   HERMES_HOOK_URL=https://hermes.neotechlab.tech/lead-created
   ```
4. Rebuild & up :
   ```bash
   docker compose up -d --build
   docker compose logs -f lead-bridge
   ```
5. Test :
   ```bash
   curl -X POST https://crm.neotechlab.tech/api/lead \
     -H "Content-Type: application/json" \
     -d '{"name":"Jean Test","email":"jean@example.com","source":"contact-form"}'
   # -> 201 {"ok":true,"leadId":"..."}
   ```

### Alternative (Supabase Edge Function)

Le pont peut aussi tourner sur Supabase Edge Function `dhkmtnvdftzuswgpnbts` (pas de serveur à maintenir) en portant la même logique de `bridge/index.js` dans un handler Deno.

---

## 9. Options de phase 2 (non bloquantes)

- Adapter le Chat en temps réel (service `espocrm-websocket` — WSS sur `/ws`).
- Brancher le mini-endpoint sur Hermes pour enrichissement automatique des leads.
- Migrer vers Traefik si on unifie avec d'autres services neotechlab.
