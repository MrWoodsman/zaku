<p align="center">
  <img src="docs/logo.png" alt="Zaku Logo" width="400">
</p>

<h1 align="center">Zaku</h1>

<p align="center">
  <strong>Free household assistant</strong><br>
  Shopping lists, recipes, a meal planner and deposit vouchers as a Progressive Web App — no login, no accounts, just a shared code
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT"></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/node-%3E%3D20-339933?logo=node.js&logoColor=white" alt="Node.js"></a>
  <a href="#quick-start-docker"><img src="https://img.shields.io/badge/docker-ready-2496ED?logo=docker&logoColor=white" alt="Docker"></a>
  <a href="#contributing"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome"></a>
</p>

---

## Screenshots

<p align="center">
  <img src="docs/screenshot.png" alt="Zaku app screenshot" width="700">
</p>

---

## What is Zaku?

Zaku is a lightweight PWA for running a household together: shopping lists, recipes, a weekly meal planner and bottle-deposit vouchers. There's no account system — every "household" is a group identified by a code. Create a group once, enter its code on any other device and everyone sees the same data. Simplicity over everything.

## Why did I build this?

A hobby project I mainly build for my own household — I wanted something login-free that my whole family could open on their phones without registering, and that could turn a recipe or a weekly meal plan straight into a shopping list. I'm keeping it open: if you want to add something, fix something, or just take inspiration from it, feel free to fork it or open a PR.

## Features

- **Shopping lists** — as many lists as you want, products with quantity and unit, check off purchased items, bulk-clear or reset a list
- **Login-free groups** — create a group or join one with its code (stored in `localStorage`), no password, no registration
- **Recipes** — a recipe library with ingredients, steps, a photo and a number of servings (drafts and published); change the servings on the recipe screen and the amounts rescale
- **Meal planner** — plan breakfast, lunch, dinner and more for each day, per person (each with their own colour), from a recipe or a free-text meal; build a shopping list from any date range in one tap
- **Recipe / plan to shopping list** — add a recipe's ingredients (rescaled to the servings you choose) or everything planned for a week to a list
- **Deposit vouchers** — photograph a bottle-deposit voucher, the app reads its barcode, tracks the amount, shop and expiry date, and shows the code as a scannable barcode at the till; mark vouchers as used, sort and filter them
- **Languages and currency** — Polish and English UI (dates, plurals, amounts and error messages included); the group picks one currency for its amounts
- **PWA / offline** — installable on your phone (standalone mode), auto-updating service worker, feels like a native app
- **Push notifications** — get notified when someone else adds products to a shared list (requires HTTPS, see [Environment Variables](#environment-variables))
- **Personal navigation** — pick and reorder the bottom-bar tabs; the rest live under "More"
- **Light / dark theme** — theme switcher (`next-themes`)
- **Mobile-first UI** — interface built for the phone (Tailwind, Radix UI, `safe-area` support)

## Tech Stack

**Frontend**

- React 19 + TypeScript
- Vite
- `vite-plugin-pwa` — manifest, service worker, offline support
- Tailwind CSS 4 + Radix UI / shadcn, Vaul drawers, Framer Motion
- TanStack Query
- React Router
- own lightweight i18n (see [Translations](#translations)), `date-fns`

**Backend**

- Node.js + Express 5
- SQLite (`sqlite` + `sqlite3`)
- Multer + Sharp — photo uploads and processing; `zxing-wasm` — reads deposit voucher barcodes
- `web-push` — push notifications; Pino — structured logs
- Vitest + Supertest — API tests and coverage

## Repo Structure

```
zaku/
├── backend/            # Express API + SQLite
│   ├── routes/v1/      # groups, lists, items, recipes, planner, deposits, shops, scan, push
│   ├── services/       # image processing, push, servings
│   ├── db.js           # DB init and table schema
│   └── index.js        # starts the server (also serves the frontend build)
├── frontend/           # React + Vite PWA
│   └── src/
│       ├── pages/      # app screens
│       ├── components/
│       ├── hooks/
│       ├── i18n/       # translations (pl, en) and the t() helper
│       └── api/        # HTTP client (attaches the group header)
├── shared/             # TS types shared between frontend/backend
├── Dockerfile
├── docker-compose.yml
├── install.sh          # first-time server install (VPS/Proxmox, systemd)
└── update.sh           # updates a running installation
```

## Quick Start (Docker)

The simplest way to run the app locally or on your own server:

```bash
git clone https://github.com/MrWoodsman/zaku.git
cd zaku
docker compose up -d --build
```

App available at http://localhost:3000 — the backend also serves the built frontend, so it's one container on one port. The SQLite database and recipe uploads live in Docker volumes (`shopping-data`, `shopping-uploads`), so they survive container restarts/rebuilds.

Updating to a newer version:

```bash
git pull
docker compose up -d --build
```

## Local Setup (without Docker)

Requires Node.js 20+.

**Backend**

```bash
cd backend
npm install
node index.js
```

The server starts on `http://localhost:3000` (or whichever `PORT` is set in `.env`).

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

Vite starts on `http://localhost:5173` and proxies `/api` and `/images` requests to the backend on `localhost:3000` (see `server.proxy` in `frontend/vite.config.ts`) — make sure the backend is actually running there.

## Environment Variables

The backend reads its config from `backend/.env` (see `backend/.env.example`). It also works without this file — the values below are the sensible defaults:

| Variable             | Default                       | Description                                                                                    |
| -------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------ |
| `PORT`               | `3000`                         | port the Express server listens on                                                              |
| `DB_PATH`            | `./data/database.sqlite`      | path to the SQLite database file (relative to `backend/`)                                       |
| `VAPID_PUBLIC_KEY`   | auto-generated on first run   | public VAPID key for push notifications; set it to pin a known pair (e.g. across a DB migration) |
| `VAPID_PRIVATE_KEY`  | auto-generated on first run   | private VAPID key — keep it secret if you set it manually                                       |
| `VAPID_SUBJECT`      | `mailto:admin@example.com`    | contact URI push services may use to reach you about your server                                |
| `LOG_LEVEL`          | `info`                         | `fatal` / `error` / `warn` / `info` / `debug`                                                  |
| `LOG_DIR`            | `./data/logs`                  | daily-rotated logs: readable `app.YYYY-MM-DD.N.log` + full JSON in `json/`; `off` = console only  |
| `LOG_RETENTION_DAYS` | `14`                           | how many days of log files to keep                                                               |
| `TRUST_PROXY`        | `loopback, linklocal, uniquelocal` | which reverse proxies to trust for the client IP in logs (Express `trust proxy`); `false` = never |

> **Push notifications need HTTPS.** The Push API only works in a [secure context](https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts) — `localhost` is fine for local dev, but on a real server (VPS/Proxmox) you need a valid TLS certificate (e.g. a reverse proxy with Let's Encrypt) in front of the app. Everything else in Zaku works fine over plain HTTP; only push notifications require it.

## Tests

API tests (Vitest + Supertest) live in `backend/`:

```bash
cd backend
npm test               # run the tests
npm run test:coverage  # with coverage
```

## API

Every endpoint except `/api/test` and `/api/v1/groups` (create / join) requires an `x-group-id` header (the group code). A code that doesn't belong to an existing group gets `401` — groups are only created through `POST /api/v1/groups`.

Errors come back as `{ "code": "LIST_NOT_FOUND", "message": "Nie znaleziono listy" }`: a stable `code` (and `params` for placeholders) plus a Polish `message`. Clients translate by code.

| Method           | Endpoint                                   | Description                                        |
| ----------------- | ------------------------------------------- | ---------------------------------------------------- |
| `POST`            | `/api/v1/groups`                           | create a group with the given code                   |
| `POST`            | `/api/v1/groups/join`                      | check that a group exists (never creates it)         |
| `GET` / `PUT`     | `/api/v1/groups/settings`                  | settings shared by the group (`currency`)            |
| `GET`             | `/api/v1/lists`                            | shopping lists in the group                          |
| `POST`            | `/api/v1/lists`                            | create a list                                        |
| `GET`             | `/api/v1/lists/:id`                        | list details with its products                       |
| `PUT` / `DELETE`  | `/api/v1/lists/:id`                        | edit / delete a list                                 |
| `POST`            | `/api/v1/lists/:id/items`                  | add a product to a list                              |
| `PUT`             | `/api/v1/lists/:id/items/mark-all`         | mark everything as purchased                         |
| `PUT`             | `/api/v1/lists/:id/items/reset-all`        | reset the "purchased" state                          |
| `DELETE`          | `/api/v1/lists/:id/items/delete-completed` | remove purchased items                               |
| `DELETE`          | `/api/v1/lists/:id/items/delete-all`       | clear a list                                         |
| `POST`            | `/api/v1/lists/add-from-recipe`            | add a recipe's ingredients to a list                 |
| `POST`            | `/api/v1/lists/:id/seen`                   | mark a list as seen by this device (`deviceId`)       |
| `GET`             | `/api/v1/items`                            | products from all lists                              |
| `GET`             | `/api/v1/items/completed`                  | purchased products, paged                            |
| `PUT` / `DELETE`  | `/api/v1/items/:id`                        | edit / delete a single product                       |
| `GET`             | `/api/v1/recipes`                          | recipes in the group                                 |
| `POST` / `PUT`    | `/api/v1/recipes` `/:id`                   | create / edit a recipe (multipart, `image` field)    |
| `DELETE`          | `/api/v1/recipes/:id`                      | delete a recipe                                      |
| `GET` / `POST`    | `/api/v1/planner/people`                   | people in the planner / add one                      |
| `PUT` / `DELETE`  | `/api/v1/planner/people/:id`               | edit / remove a person                               |
| `GET` / `POST`    | `/api/v1/planner/meals`                    | meals in a date range (`from`, `to`) / plan a meal   |
| `DELETE`          | `/api/v1/planner/meals/:id`                | remove a planned meal                                |
| `GET`             | `/api/v1/planner/ingredients`              | summed ingredients of the planned recipes in a range |
| `GET`             | `/api/v1/deposits`                         | deposit vouchers (sort, filter, paging)              |
| `GET`             | `/api/v1/deposits/summary`                 | amount to collect and vouchers expiring soon         |
| `PUT` / `DELETE`  | `/api/v1/deposits/:id`                     | edit / delete a voucher                              |
| `PUT`             | `/api/v1/deposits/:id/used`                | mark a voucher as used / not used                    |
| `POST`            | `/api/v1/scan`                             | read the barcode from a photo (nothing is saved)     |
| `POST`            | `/api/v1/scan/deposit`                     | save a voucher with its photo                        |
| `GET`             | `/api/v1/shops`                            | shops with this group's favourite / hidden status    |
| `PUT`             | `/api/v1/shops/:id/status`                 | set a shop as favourite or hidden (`null` resets it) |
| `GET`             | `/api/v1/push/vapid-public-key`            | public VAPID key, for `pushManager.subscribe()`       |
| `POST`            | `/api/v1/push/subscribe`                   | save this device's push subscription                 |
| `DELETE`          | `/api/v1/push/subscribe`                   | remove this device's push subscription                |

## Deploy to Your Server (VPS / Proxmox)

This is how I deploy the app on my own Proxmox — no Docker, as a systemd service on Debian/Ubuntu.

1. Clone the repo to `/opt/shopping-list-pwa` (both scripts assume this base path).
2. As root, run `./install.sh` — it installs Node.js/npm, builds the frontend, installs the backend dependencies and creates a `shopping-app` systemd service, which it starts immediately and enables on boot. It also adds a `shopping-logs` alias for tailing logs.
3. For subsequent updates use `./update.sh` — it does `git fetch` + `git reset --hard origin/main`, rebuilds the frontend, updates the backend dependencies and restarts the service.

Useful commands after installation:

```bash
systemctl status shopping-app
journalctl -u shopping-app -f     # or the alias: shopping-logs
grep ERROR /opt/shopping-list-pwa/backend/data/logs/*.log   # errors only (log files are kept for 14 days)
systemctl restart shopping-app
```

## Contributing

PRs and issues are welcome — this is a hobby project, so there's no rigid process, but I try to stick to a few rules:

1. Fork the repo and work on a separate branch (e.g. `feat/feature-name`).
2. I try to write commits following the `type(scope): description` convention (e.g. `feat(recipes): add filtering`, `fix(lists): fix item deletion`) — please stick to it if you can.
3. If you change the backend, add/update tests in `backend/routes/v1/*.test.js` and make sure `npm test` passes.
4. Open a Pull Request with a short description of what and why you're changing.

### Translations

The app has its own small i18n layer (no library) in `frontend/src/i18n`. Polish is the source language and English is complete, so every screen, toast and error message is available in both. All UI text goes through `t("module.key")` — never hard-code a string in a component.

- **Texts** live in `frontend/src/i18n/locales/<lang>/<module>.json` (`app`, `common`, `deposit`, `errors`, `nav`, `planner`, `recipes`, `settings`, `shopping`). The file name is the first part of the key, so `t("deposit.details.usedToast")` is `deposit.json` → `details` → `usedToast`.
- **Placeholders and plurals:** `{count}`-style placeholders are filled from the second argument of `t(...)`. A text that depends on a number is an object with plural forms (`one`, `few`, `many`, `other`; `other` is required), picked by the `count` variable.
- **Adding or changing a text:** add the key to `pl/<module>.json` first (it defines the keys), then to `en/<module>.json`. English is type-checked against Polish, so a missing or misspelled key fails `cd frontend && npx tsc -b`.
- **Adding a language:**
  1. Add its code to `Language` and `LANGUAGES` in `frontend/src/i18n/index.ts` (with a flag code from [flag-icons](https://flagicons.lipis.dev/) and a BCP 47 locale such as `de-DE`).
  2. Copy `locales/en/` to `locales/<code>/`, translate the JSON files and register the language in `MESSAGES` in `i18n/index.ts`.
  3. Add its date-fns locale to `DATE_LOCALES` in `i18n/dateLocale.ts`.
  4. Nothing to do for server errors: they are translated from the `errors.server.*` texts you just copied (see below).
  
  A missing key falls back to Polish, then to the key itself, so nothing ever renders empty.
- **Server errors:** the backend always answers in Polish, but every error also carries a stable `code` (and `params` for placeholders), e.g. `{ "code": "INVALID_CURRENCY", "message": "Nieprawidłowa waluta" }`. The client translates by code, so rewording a message on the server never breaks a translation. When you add an error to the backend, add a `code`, map it in `SERVER_CODES` (`i18n/serverMessages.ts`) and add the text under `server` in `errors.json` for each language. An error without a known code falls back to the generic message of the screen that failed.
- **Editor tip:** the [i18n Ally](https://marketplace.visualstudio.com/items?itemName=Lokalise.i18n-ally) VS Code extension shows the translation next to each `t("...")` and lets you edit it in place. It needs a small config (`.vscode/settings.json` plus `.vscode/i18n-ally-custom-framework.yml`), which is not committed — see the settings below.

```jsonc
// .vscode/settings.json
{
  "i18n-ally.localesPaths": ["frontend/src/i18n/locales"],
  "i18n-ally.pathMatcher": "{locale}/{namespace}.json",
  "i18n-ally.namespace": true,
  "i18n-ally.enabledParsers": ["json"],
  "i18n-ally.enabledFrameworks": ["custom"],
  "i18n-ally.keystyle": "nested",
  "i18n-ally.sourceLanguage": "pl",
  "i18n-ally.displayLanguage": "pl"
}
```

```yaml
# .vscode/i18n-ally-custom-framework.yml
languageIds: [typescript, typescriptreact]
usageMatchRegex:
  - "[^\\w\\d]t(?:Now)?\\(\\s*['\"`]({key})['\"`]"
  - "labelKey:\\s*['\"`]({key})['\"`]"
```

Report bugs and ideas here: [GitHub Issues](https://github.com/MrWoodsman/zaku/issues).

## Roadmap

- **Smart list** — product suggestions based on shopping habits (the screen already exists, the logic is "coming soon")
- **Deposit reminders** — a daily push notification about vouchers that are about to expire
- Real-time sync across devices in the same group (Socket.IO is already a dependency, waiting to be wired up)
- More languages and currencies

## License

Released under the [MIT license](LICENSE) — do whatever you want with it, just keep the copyright notice.
