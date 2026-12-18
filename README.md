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
- own lightweight i18n (see [Translations](docs/TRANSLATING.md)), `date-fns`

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
│   ├── routes/v1/      # groups, lists, items, recipes, planner, tasks, members, deposits, shops, scan, push
│   ├── services/       # image processing, push, servings
│   ├── db.js           # DB init and table schema
│   └── index.js        # starts the server (also serves the frontend build)
├── frontend/           # React + Vite PWA
│   └── src/            # grouped by feature, see docs/STRUCTURE.md
│       ├── app/        # app shell: layout and bottom navigation
│       ├── features/   # one folder per feature: screens, components, hooks, API calls
│       ├── shared/     # UI kit, common components, hooks and the HTTP client
│       ├── config/     # routes and changelog
│       └── i18n/       # translations (pl, en) and the t() helper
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

A REST API under `/api/v1`, one `x-group-id` header (the group code) identifies the household:

```bash
curl -H "x-group-id: DOM-AB12" http://localhost:3000/api/v1/lists
```

Endpoints by area: groups and settings, shopping lists and products, recipes, meal planner, deposit vouchers and shops, push notifications. The full list, the error format and examples are in **[docs/API.md](docs/API.md)**.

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

Every UI text goes through `t("...")` — adding a text or a whole language is described in **[docs/TRANSLATING.md](docs/TRANSLATING.md)**.

Report bugs and ideas here: [GitHub Issues](https://github.com/MrWoodsman/zaku/issues).

## Roadmap

- **Smart list** — product suggestions based on shopping habits (the screen already exists, the logic is "coming soon")
- **Deposit reminders** — a daily push notification about vouchers that are about to expire
- Real-time sync across devices in the same group (Socket.IO is already a dependency, waiting to be wired up)
- More languages and currencies

## License

Released under the [MIT license](LICENSE) — do whatever you want with it, just keep the copyright notice.
