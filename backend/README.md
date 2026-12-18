# TradeNox local setup

The simulator uses a fixed sample watchlist. Guest orders stay in memory. Signed-in orders and the associated holdings are stored in MongoDB.

## Development

Run npm ci in each of backend, frontend and dashboard. Use Node.js 22 or 24. Create a local backend/.env with these values.

```dotenv
MONGO_URL=<MongoDB replica set or Atlas connection string>
TOKEN_KEY=<random signing secret>
```

Run npm run dev in backend (port 5000), npm start in frontend (3000) and npm start in dashboard (3001). Use localhost for all three origins. MONGO_URI and JWT_SECRET also work. Open http://localhost:3001/?demo=1 for an offline guest session.

Run npm test in backend for the HTTP and order tests. These use isolated storage doubles. In each React project run npm test -- --watchAll=false --runInBand and npm run build.

## Release

- Deploy the API and both web apps together. Set NODE_ENV=production on the API and use npm start. Use a transaction-capable MongoDB cluster and allow the new indexes to finish before routing traffic.
- The default production origins match the two Vercel projects. For custom hosts set FRONTEND_URL and DASHBOARD_URL on the API, REACT_APP_DASHBOARD_URL and REACT_APP_API_URL on frontend, and REACT_APP_PLATFORM_URL on dashboard. Use full origins with no trailing slash. Update the upstream destination in dashboard/vercel.json when moving the API.
- Keep the dashboard API behind the same-origin /api rewrite. Sign-in returns a 90-second code. The browser posts it to the dashboard to establish its HTTP-only cookie. Only the configured frontend origin may exchange it. Verify login, reload, sign-out and direct links on the target domains after deployment.
- Legacy orders, positions and holdings without userId are excluded from account reads. No legacy records are deleted or assigned automatically. If ownership can be verified, reconcile the order history and the corresponding per-symbol balances together before importing them.
- The order API uses a client-generated requestId per paper order. Reuse it on a network retry. GET /allOrders returns up to 50 rows in orders and an optional next cursor for the before query parameter.
