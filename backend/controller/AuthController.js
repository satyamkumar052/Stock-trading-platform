const crypto = require("node:crypto");
const bcrypt = require("bcrypt");
const User = require("../models/UserModel");
const { createSecretToken } = require("../utils/secretToken");
const { frontend, dashboard, cookieOptions, sessionSeconds } = require("../config");

const hash = (code) => crypto.createHash("sha256").update(code).digest("hex");

// The two sites have different cookie domains. Exchange a short-lived, single-use
// code via a top-level POST so the dashboard can set a first-party session cookie.
async function issueCode(user, res, status) {
  const code = crypto.randomBytes(32).toString("hex");
  await User.updateOne({ _id: user._id }, {
    $set: { loginCode: hash(code), loginExpiry: new Date(Date.now() + 90000) },
  });
  res.status(status).json({ success: true, code });
}

function credentials(body) {
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  return { email, password };
}

module.exports.Signup = async (req, res) => {
  const { email, password } = credentials(req.body);
  const username = typeof req.body?.username === "string" ? req.body.username.trim() : "";
  if (!username || username.length > 60 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Enter a valid name and email address." });
  }
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: "Use at least 8 characters and at most 72 bytes for your password." });
  }
  const duplicate = () => res.status(409).json({ message: "This email is registered. Try signing in." });
  try {
    if (await User.exists({ email })) return duplicate();
    const user = await User.create({ email, password, username });
    await issueCode(user, res, 201);
  } catch (error) {
    if (error.code === 11000) return duplicate();
    throw error;
  }
};

module.exports.Login = async (req, res) => {
  const { email, password } = credentials(req.body);
  if (!email || !password) return res.status(400).json({ message: "Enter your email and password." });
  const user = await User.findOne({ email }).select("+password");
  if (!user || !await bcrypt.compare(password, user.password)) {
    return res.status(401).json({ message: "Incorrect email or password." });
  }
  await issueCode(user, res, 200);
};

module.exports.openSession = async (req, res) => {
  if (req.get("Origin") !== frontend) return res.sendStatus(403);
  const code = req.body?.code;
  const user = typeof code === "string" && /^[a-f0-9]{64}$/.test(code) &&
    await User.findOneAndUpdate(
      { loginCode: hash(code), loginExpiry: { $gt: new Date() } },
      { $unset: { loginCode: 1, loginExpiry: 1 } }
    );
  if (!user) return res.redirect(303, frontend + "/login?expired=1");
  res.cookie("token", createSecretToken(user._id), { ...cookieOptions, maxAge: sessionSeconds * 1000 });
  res.redirect(303, dashboard + "/");
};

module.exports.logout = (req, res) => {
  res.clearCookie("token", cookieOptions);
  res.sendStatus(204);
};
