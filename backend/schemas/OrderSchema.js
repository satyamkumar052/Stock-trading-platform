const { Schema } = require("mongoose");

const OrderSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  requestId: { type: String, required: true },
  name: { type: String, required: true },
  qty: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
  price: { type: Number, required: true, min: 0.01 },
  mode: { type: String, enum: ["BUY", "SELL"], required: true },
  createdAt: { type: Date, default: Date.now },
});

OrderSchema.index({ userId: 1, _id: -1 });
OrderSchema.index({ userId: 1, requestId: 1 }, {
  unique: true, partialFilterExpression: { requestId: { $type: "string" } },
});

module.exports = { OrderSchema };
