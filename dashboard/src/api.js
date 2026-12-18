import axios from "axios";

const local = process.env.NODE_ENV === "development";
export const platform = process.env.REACT_APP_PLATFORM_URL ||
  (local ? "http://localhost:3000" : "https://trading-platform-ten.vercel.app");

export const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || (local ? "http://localhost:5000" : "/api"),
  timeout: 30000,
  withCredentials: true,
});
