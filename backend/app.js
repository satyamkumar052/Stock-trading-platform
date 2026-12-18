require("dotenv").config({ quiet: true });
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { origins, tokenKey } = require("./config");
const { requireUser } = require("./middleware/AuthMiddleware");
const { HoldingModel } = require("./models/HoldingModel");
const { OrderModel } = require("./models/OrderModel");

const app = express();
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  const origin = req.get("Origin");
  if (origin && !origins.includes(origin)) {
    return res.status(403).json({ message: "Origin not allowed." });
  }
  next();
});
app.use(cors({ origin: origins, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: "8kb" }));
app.get("/", (req, res) => res.send("TradeNox API"));
app.use(require("./Routes/AuthRoute"));
app.use(requireUser, require("./Routes/TradingRoute"));

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: "Invalid request." });
  }
  console.error("API request failed", err.name, err.code);
  res.status(500).json({ message: "Service unavailable. Please try again." });
});

async function start() {
  const uri = process.env.MONGO_URL || process.env.MONGO_URI;
  if (!uri || !tokenKey) throw new Error("Configure MONGO_URL and TOKEN_KEY before starting.");
  await mongoose.connect(uri);
  // Enforce account and idempotency indexes before accepting orders.
  await Promise.all([HoldingModel.init(), OrderModel.init(), require("./models/UserModel").init()]);
  app.listen(process.env.PORT || 5000, () => console.log("TradeNox API ready"));
}

if (require.main === module) {
  start().catch((error) => {
    console.error("Could not start API:", error.name, error.code || "Check configuration and database access.");
    process.exit(1);
  });
}

module.exports = app;
