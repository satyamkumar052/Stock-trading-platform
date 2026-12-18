const { Schema } = require("mongoose");

const HoldingSchemas = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true },
  qty: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
  avg: Number,
  costPaise: { type: Number, min: 0, validate: Number.isSafeInteger },
  price: Number,
  net: String,
  day: String,
});

HoldingSchemas.index({ userId: 1, name: 1 }, {
  unique: true, partialFilterExpression: { userId: { $type: "objectId" } },
});

module.exports = { HoldingSchemas };
