# DEPLOY — VPS 72.61.193.251 (email-automation + n8n)

Prérequis (à fournir une fois) : accès SSH, valeurs `.env` (jamais en dur ici).

## 1. n8n + Postgres + Redis (compose existant)

```sh
ssh user@72.61.193.251
mkdir -p /opt/email-automation && cd /opt/email-automation
# déposer infra/docker-compose.yml + .env (POSTGRES_PASSWORD, N8N_USER,
# N8N_PASSWORD, WEBHOOK_URL=https://<hote>/n8n) — .env jamais commité
docker compose -f infra/docker-compose.yml config   # drift check
docker compose -f infra/docker-compose.yml up -d postgres redis n8n
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:5678/healthz  # attendu 200
```

## 2. Dashboard Fastify (email-automation/)

```sh
cd /opt/email-automation/app   # contenu de email-automation/ SANS data/ ni .env
npm ci --omit=dev
cat > .env <<EOF
PORT=4021
DASHBOARD_TOKEN=<généré : openssl rand -hex 16>
DATA_DIR=/var/lib/email-automation
EOF
mkdir -p /var/lib/email-automation
# service systemd email-automation.service -> node src/server.js, restart=always
systemctl enable --now email-automation
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:4021/api/stats \
  -H "Authorization: Bearer <token>"  # attendu 200
```

Première synchro Gmail sur le VPS : `node scripts/gmail-ingest.js`
(requiert `data/gmail.json` + OAuth régénéré côté serveur, voir ticket phase 2).

## 3. Reverse proxy (Caddy, hôte existant crm.neotechlab.tech)

```
/n8n/*  -> 127.0.0.1:5678 (basic auth n8n active, pas d'expo sans auth)
/mail/* -> 127.0.0.1:4021 (header Authorization requis, no-store déjà servi)
```

## 4. Vérifs post-déploiement

- `GET /api/stats` 200 + `pending` > 0 ; page `/` 200 sans écran d'erreur.
- `GET /api/mailboxes` : gmail match, outlook/contact off tant que non configurés.
- Aucune donnée démo : `npm test` (garde-fou zéro-fictif) vert.
- Secrets : `grep -r` sur `.env`, clés OAuth, tokens → rien dans le repo déployé.

## 5. Rollback

```sh
docker compose -f infra/docker-compose.yml down   # n8n seul, volumes gardés
systemctl stop email-automation                   # dashboard seul
```

Le local (port 4021) reste la référence tant que le VPS n'est pas validé.
