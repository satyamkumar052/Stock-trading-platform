const router = require("express").Router();
const mongoose = require("mongoose");
const { OrderModel } = require("../models/OrderModel");
const { HoldingModel } = require("../models/HoldingModel");
const { PositionModel } = require("../models/PosititonModel");
const { validOrder, nextHolding } = require("../utils/orders");

router.get("/allOrders", async (req, res) => {
  const filter = { userId: req.user._id };
  const { before } = req.query;
  if (before !== undefined) {
    if (typeof before !== "string" || !/^[a-f0-9]{24}$/i.test(before)) {
      return res.status(400).json({ message: "Invalid order cursor." });
    }
    filter._id = { $lt: before };
  }
  const orders = await OrderModel.find(filter).sort({ _id: -1 }).limit(51)
    .select("name qty price mode createdAt").lean();
  res.json({ orders: orders.slice(0, 50), next: orders.length > 50 ? orders[49]._id : null });
});

router.get("/allHoldings", async (req, res) => {
  res.json(await HoldingModel.find({ userId: req.user._id, qty: { $gt: 0 } })
    .select("name qty price avg costPaise day").sort({ name: 1 }).lean());
});

router.get("/allPositions", async (req, res) => {
  res.json(await PositionModel.find({ userId: req.user._id }).select("-userId").lean());
});

router.get("/getQty/:name", async (req, res) => {
  const holding = await HoldingModel.findOne({ userId: req.user._id, name: req.params.name })
    .select("qty").lean();
  res.json({ qty: holding?.qty ?? 0 });
});

function replay(res, existing, input) {
  if (["name", "qty", "price", "mode"].some((key) => existing[key] !== input[key])) {
    return res.status(409).json({ message: "This order ID was already used." });
  }
  res.json({ success: true, id: existing._id });
}

router.post("/newOrder", async (req, res) => {
  if (!validOrder(req.body)) {
    return res.status(400).json({ message: "Check the symbol, quantity, price and order type." });
  }
  const { name, mode, qty, price, requestId } = req.body;
  const userId = req.user._id;
  const identity = { userId, requestId };
  const instrument = { userId, name };
  const existing = await OrderModel.findOne(identity).lean();
  if (existing) return replay(res, existing, req.body);

  // Both records commit together. Competing sells retry on a write conflict and
  // re-read the latest quantity inside the new transaction.
  try {
    const result = await mongoose.connection.transaction(async (session) => {
      const holding = await HoldingModel.findOne(instrument).session(session).lean();
      const next = nextHolding(holding, req.body);
      if (next.error) return next;
      const [order] = await OrderModel.create([{ ...identity, name, mode, qty, price }], { session });
      await HoldingModel.updateOne(instrument, { $set: next }, { session, upsert: true, runValidators: true });
      return { id: order._id };
    });
    if (result.error) {
      const prior = await OrderModel.findOne(identity).lean();
      if (prior) return replay(res, prior, req.body);
      return res.status(409).json({ message: result.error });
    }
    res.status(201).json({ success: true, id: result.id });
  } catch (error) {
    if (error.code !== 11000) throw error;
    const prior = await OrderModel.findOne(identity).lean();
    if (prior) return replay(res, prior, req.body);
    res.status(409).json({ message: "Your holdings changed. Review the order and retry." });
  }
});

module.exports = router;
