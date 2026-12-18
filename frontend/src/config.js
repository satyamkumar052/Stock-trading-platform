const local = process.env.NODE_ENV === "development";
export const dashboard = process.env.REACT_APP_DASHBOARD_URL ||
  (local ? "http://localhost:3001" : "https://trading-dashboard-khaki-eight.vercel.app");
export const api = process.env.REACT_APP_API_URL ||
  (local ? "http://localhost:5000" : "https://backend-8k3f.onrender.com");
export const sessionUrl = local ? api + "/session" : dashboard + "/api/session";
