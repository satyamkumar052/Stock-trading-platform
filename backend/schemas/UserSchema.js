const { Schema } = require("mongoose");

const UserSchema = new Schema({
  email: { type: String, required: true, unique: true, trim: true, maxlength: 254 },
  username: { type: String, required: true, trim: true, maxlength: 60 },
  password: { type: String, required: true, select: false },
  createdAt: { type: Date, default: Date.now },
  loginCode: { type: String, select: false, unique: true, sparse: true },
  loginExpiry: { type: Date, select: false },
});

module.exports = { UserSchema };
