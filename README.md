# email-automation

Dashboard central d'email-automation Neotech Lab : file des urgents
multi-boîtes, brouillons à valider, zéro envoi automatique.

## Contenu

| Chemin              | Rôle                                                                                                           |
| ------------------- | -------------------------------------------------------------------------------------------------------------- |
| `email-automation/` | serveur Fastify : lecture IMAP multi-boîtes, file des urgents, brouillons, module Telegram, relève automatique |
| `agence-ia/`        | documentation du chantier : synthèse, mécanismes, références                                                   |
| `n8n/`              | workflows n8n (`triage`, `read-check`, `notify`)                                                               |
| `infra/`            | déploiement (`DEPLOY.md`, `docker-compose.yml`)                                                                |
| `socle/`            | socle Twenty CRM : serveur local, page web, tests (`test.js`, `test-twenty.js`)                                |
| `crm/`              | bridge de capture EspoCRM : formulaire front vers API Lead (`bridge/`), Caddy, compose                         |

## Installation

```bash
cd email-automation
npm install
cp .env.example .env   # puis renseigner les accès IMAP
```

## Lancement

```bash
npm start   # node src/server.js
npm run dev # --watch
```

## Tests

```bash
npm run check  # node --test test.js
```

> Si `better-sqlite3` refuse de charger (`was compiled against a different
Node.js version`), reconstruire le binding : `npm rebuild better-sqlite3`.

## Principes

- Zéro envoi automatique : les brouillons se valident à la main.
- Aucun secret dans le dépôt : `.env` et `*.db` sont ignorés, seul
  `.env.example` documente les variables.
