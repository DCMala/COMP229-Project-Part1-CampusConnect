# CampusConnect Lost & Found

COMP229 Web Application Development · Project Part 2, Parts A and B
Dylan Chibu Malala · 301533025 · Sole developer

CampusConnect lets campus members browse and filter lost-and-found reports, register and sign in, and create, update, resolve or delete their own reports.

## Run locally

Install Node.js 20.19+ and Docker Desktop with Compose, or use a MongoDB Atlas cluster that supports transactions.

1. From this project directory, run `npm ci`.
2. Create `.env` from `.env.example` (`Copy-Item .env.example .env` in PowerShell, or `cp .env.example .env` in Bash).
3. Replace the example JWT secret. Generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
4. For local MongoDB, start Docker Desktop and run `docker compose up -d --wait`. For Atlas, set `MONGODB_URI` to your own Atlas connection string with the `campusconnect` database.
5. Run `npm run seed` if you want the three fictional demo reports.
6. Run `npm run build` and then `npm start`. Open [http://localhost:3000](http://localhost:3000).

For optional local seed data, set your own `SEED_EMAIL` and `SEED_PASSWORD` in `.env`. The seed script stores only a bcrypt hash and never prints the password. Create a separate account for a clean walkthrough. Avoid seeding a public database.

For hot reload, run `npm run server` and `npm run dev` in separate terminals. Open the Vite address shown in the terminal. Vite proxies `/api` to Express. The compiled app uses the same origin for both the UI and API.

MongoDB uses a replica set for transactions. Registration creates a user in `users`. Report creation and account deletion use transactions to keep `users` and `reports` consistent. To stop the local database while preserving its data, run `docker compose down`.

## REST routes

| Method | Path | Access |
| --- | --- | --- |
| GET | /api/health | Public |
| POST | /api/users | Public registration |
| POST | /api/auth/login | Public login |
| POST | /api/auth/logout | Signed-in user; revokes existing account tokens |
| GET | /api/users | Signed-in directory; display names only |
| GET, PATCH, DELETE | /api/users/me | Signed-in account |
| GET | /api/reports | Public listing |
| POST | /api/reports | Signed-in user |
| GET | /api/reports/mine | Signed-in user's listing |
| GET | /api/reports/:id | Public detail |
| PATCH, DELETE | /api/reports/:id | Report owner |

Pass the issued JWT in `Authorization: Bearer <token>`. Login takes `email` and `password`. Registration also takes `name`. Reports require `title`, `description`, `location`, `type` and `category`; optional `status` defaults to `Open`. Listings return `{ reports, hasMore }` and accept `q`, `type`, `category`, `status`, `page` and `limit` (1–12).

## Verify and demonstrate

Run `npm test` for seven isolated React component tests. For a real MongoDB replica set without Docker, run `npm run test:server` in one terminal, then `npm run test:api` in another. Run `npm run build` before starting that test server if you want to test the production UI. Run `npx cypress run --browser electron` against the running test server for two E2E scenarios. Tests create and remove disposable accounts and reports. To target another server use `TEST_API_URL` (API tests) or `TEST_BASE_URL` (Cypress). The GitHub Actions workflow runs these checks automatically and uploads screenshots and a genuine Cypress MP4.

Live application: https://campusconnect-dylan-malala.vercel.app/
Agile board: https://github.com/users/DCMala/projects/2
Submission links and remaining manual recording tasks: `docs/LINKS.md`, `docs/DEMO-SCRIPT.md`, `docs/RECORDER-STEPS.md`.

Deploy the existing repository to Vercel as Vite with `npm run build` and output `dist`. Configure private `MONGODB_URI` and `JWT_SECRET` environment variables, then deploy. The `api/index.js` function serves the Express API with a shared connection promise. Configure the Atlas app user with readWrite on the CampusConnect database only. Never commit a real `.env`. The submitted `.env.example` contains placeholders only.

The optional seed account is for local demonstrations only. The public deployment is deliberately unseeded. Register your own account to post. Account deletion is permanent and removes the account's reports in a MongoDB transaction.

Security limitations: JWTs use per-tab sessionStorage; CSP helps reduce script injection risk but an XSS flaw could still expose a token. Logout invalidates every current session of that account. Login throttling is per warm function instance, not a distributed shared store. Password reset, email verification, uploads and private messaging are future scope.

Use the notes in the two-slide demonstration deck for a 5–10 minute walkthrough. Start with the slides, then open the app and demonstrate browsing, registration, creating a report, editing it, resolving it and deleting it. Open the API tests and MVC source to explain how the flow works. The backlog and task board are in `docs/BOARD.md`.

## Source map

- `src/main.jsx` — React views, routing, controlled forms, session state and API calls.
- `server/routes/` — Express REST routes.
- `server/controllers/` — user and report operations.
- `server/models/` — Mongoose schemas for users and reports.
- `server/middleware/` — JWT verification and JSON error responses.
- `shared/options.js` — report types, categories and statuses for both tiers.

Course references: Project Part 2.docx (authoritative), completed Part 1 EDD/backlog/deck, Week 8 React Forms/State Management labs, Unit Testing (4) (4).pptx, cypressAI-TEST.docx, AI-Driven Testing Tools - Cypress AI.pdf and Testing and Deploying a Full-Stack.pdf.
