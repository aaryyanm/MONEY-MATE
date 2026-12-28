# MoneyMate

MoneyMate is a student-oriented, virtual savings tracker. It helps students record progress toward personal goals, maintain a separate emergency savings record, and build consistent habits. It does not connect to a bank, accept deposits, transfer funds, or give individualized financial advice.

This repository is a newly generated starter implementation based on the MoneyMate academic project concept. It is not a recovery of the original coursework source. It has no verified public adoption or external contributors at this time.

## Features

- Savings goals with a target, recorded contributions and completion workflow.
- Separate emergency savings tracker with withdrawal reason and a two-withdrawal-per-UTC-month tracking rule.
- Points and achievement tiers for recorded deposits.
- Opt-in global leaderboard showing only pseudonymous aliases and points.
- Rule-based savings mentor prompts (not a connected AI model).
- Responsive dark-blue dashboard and a local browser demo.
- MongoDB persistence, password hashing, expiring JWTs, authenticated per-user records and API rate limiting.

## Getting started

Requirements: Node.js 22+ and npm; MongoDB Community Server or an authorized MongoDB Atlas database for authenticated mode.

```bash
npm install
npm run dev -w client
```

Open the local Vite URL (typically http://localhost:5173) and select **Explore the demo**. Demo data is fictional and stored in your current browser's local storage.

For real account mode, copy `server/.env.example` to `server/.env` (do not commit it). Set the MongoDB connection string and a randomly generated JWT secret. For example, generate a secret locally:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Then run:

```bash
npm run dev
```

The development web server forwards API traffic to port 4000. For a local production-style run, execute `npm run build` then `npm start` and open http://localhost:4000. Deploy behind HTTPS, restrict database access, and complete a security review before hosting publicly.

## Architecture

```text
React / Vite browser UI
       | JSON over HTTP (HTTPS in deployment)
Express API -> auth / validation / savings state transitions
       |
MongoDB users collection (one document per account)
```

Currency is represented as integer paise. The API derives the account identity from a signed bearer token, never from a user-supplied account ID. Updates use an optimistic version check. The public-facing leaderboard endpoint requires login and shares only opted-in aliases and points.

## Commands

| Command | Purpose |
| --- | --- |
| npm ci | Install workspace dependencies from lockfile |
| npm run dev | Start API and web dev servers |
| npm run dev -w client | Run local demo UI only |
| npm test | Run savings rule tests |
| npm run build | Build frontend |
| npm start | Serve built frontend and API |

## Status and roadmap

Early-stage prototype. No production deployment or independently verified usage is claimed. Remaining work includes end-to-end testing against MongoDB, browser accessibility review, deployment configuration, account recovery/deletion, stronger abuse protections, scalable transaction storage, user feedback and external contributions. Campus/city rankings, voucher integrations, and a connected AI mentor are future possibilities, not implemented features.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

## Licensing

This newly generated starter is distributed under the [MIT License](LICENSE). Third-party dependencies have their own licenses.

