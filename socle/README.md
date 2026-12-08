# neotechlab-socle

Socle local d'ingestion de leads pour neotechlab. Expose un mini-endpoint
`POST /api/lead` qui valide et persiste un lead en SQLite. Le schéma est
aligné sur le contrat du futur pont EspoCRM/Hermes.

## Stack

- **Node.js** (ESM) + **Fastify** 4
- **better-sqlite3** (SQLite synchrone, WAL)

## Démarrage

```bash
npm install
cp .env.example .env   # ajuster PORT / DB_PATH si besoin
npm start              # écoute sur http://localhost:4000
```

## Interface de test

Ouvre **http://localhost:4000** dans un navigateur : un mini formulaire
(`web/index.html`) envoie un lead via `POST /api/lead` et affiche le résultat.

## Endpoints

| Méthode | URL         | Description                                  |
| ------- | ----------- | -------------------------------------------- |
| GET     | `/`         | Interface de test (formulaire de lead)       |
| GET     | `/health`   | Healthcheck (`{ ok, uptime }`)               |
| POST    | `/api/lead` | Crée un lead. Retourne `201` + le lead créé. |

### Exemple `POST /api/lead`

```bash
curl -X POST http://localhost:4000/api/lead \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Marie Dupont",
    "email": "marie@example.com",
    "phone": "+33612345678",
    "source": "form-contact",
    "consent": true
  }'
```

### Validation

- `name` : requis, non vide
- `email` : requis, doit contenir `@`
- `consent` : optionnel (`boolean` ou `0/1`)
- Retourne `400` + liste d'erreurs si invalide.

## Schéma `leads`

| Colonne      | Type    | Défaut            |
| ------------ | ------- | ----------------- |
| `id`         | INTEGER | AUTOINCREMENT     |
| `name`       | TEXT    | NOT NULL          |
| `email`      | TEXT    | NOT NULL          |
| `phone`      | TEXT    | `null`            |
| `source`     | TEXT    | `null`            |
| `message`    | TEXT    | `null`            |
| `page`       | TEXT    | `null`            |
| `referrer`   | TEXT    | `null`            |
| `consent`    | INTEGER | `0`               |
| `status`     | TEXT    | `'new'`           |
| `created_at` | TEXT    | `datetime('now')` |
