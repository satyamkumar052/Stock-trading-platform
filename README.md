# TradeNox

TradeNox is a full-stack paper trading simulator. Search a sample watchlist, practice buy and sell orders, and see how those orders change your holdings and portfolio. It uses fixed sample prices, not live market data, and does not execute real trades.

## Try it

- [Trading site](https://trading-platform-ten.vercel.app/) — project overview, sign-up, and sign-in.
- [Trading dashboard](https://trading-dashboard-khaki-eight.vercel.app/) — watchlist, portfolio, holdings, and order history.
- [Guest demo](https://trading-dashboard-khaki-eight.vercel.app/?demo=1) — no account or backend connection required. Orders reset on reload.

## Features

- Search and sort the sample stock watchlist, then place simulated buy and sell orders.
- Review portfolio allocation, holdings, and order history. Signed-in orders and holdings are saved in MongoDB.
- Sign in from the trading site. A short-lived, single-use code lets the dashboard start a session with an HTTP-only cookie.

### When the backend is asleep

The frontend and dashboard check the Render API when they open. If it takes a moment to respond, they show **“Waking up backend, please wait a moment…”**. The notice clears when the API is ready. After 90 seconds without a response, visitors can retry. The guest demo skips this check.

## Project structure

| Folder | What it runs | Stack |
| --- | --- | --- |
| `frontend/` | Public site, sign-up, and sign-in | React, React Router, Axios |
| `dashboard/` | Watchlist, paper orders, and portfolio | React, React Router, Axios, Chart.js |
| `backend/` | Authentication and paper trading API | Node.js, Express, MongoDB, Mongoose |

The two web apps are hosted on Vercel. The API runs on Render, and the dashboard reaches it through a same-origin `/api` rewrite.

## Run locally

Use Node.js 22 or 24. For account features, use MongoDB Atlas or a local replica set that supports transactions. You can run the guest demo with just the dashboard.

```sh
git clone https://github.com/satyamkumar052/Stock-trading-platform.git
cd Stock-trading-platform
npm --prefix backend ci
npm --prefix frontend ci
npm --prefix dashboard ci
```

Create `backend/.env` for local development. Replace the placeholders and keep the file out of Git:

```dotenv
MONGO_URL=<your MongoDB connection string>
TOKEN_KEY=<your signing secret>
```

Create `dashboard/.env.development.local` with `PORT=3001` so the two React apps don't compete for port 3000. From the repository root, run these commands in separate terminals:

| Command | Local URL |
| --- | --- |
| `npm --prefix backend run dev` | [API · localhost:5000](http://localhost:5000/) |
| `npm --prefix frontend start` | [Site · localhost:3000](http://localhost:3000/) |
| `npm --prefix dashboard start` | [Dashboard · localhost:3001](http://localhost:3001/) |

Use `localhost` consistently for the sign-in flow. The API root should return `TradeNox API`. To try the dashboard without setting up the API or MongoDB, open [localhost:3001/?demo=1](http://localhost:3001/?demo=1).

## Run tests

```sh
npm --prefix backend test
npm --prefix frontend test -- --watchAll=false --runInBand
npm --prefix dashboard test -- --watchAll=false --runInBand
```

See [the backend setup and deployment notes](backend/README.md) for production configuration.

Built by [Satyam Kumar](https://github.com/satyamkumar052).
