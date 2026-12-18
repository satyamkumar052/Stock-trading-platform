const local = process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test";
const frontend = process.env.FRONTEND_URL || (local
  ? "http://localhost:3000" : "https://trading-platform-ten.vercel.app");
const dashboard = process.env.DASHBOARD_URL || (local
  ? "http://localhost:3001" : "https://trading-dashboard-khaki-eight.vercel.app");

module.exports = {
  frontend, dashboard, origins: [frontend, dashboard],
  tokenKey: process.env.TOKEN_KEY || process.env.JWT_SECRET,
  cookieOptions: { httpOnly: true, secure: !local, sameSite: "lax", path: "/" },
  sessionSeconds: 3 * 24 * 60 * 60,
};
