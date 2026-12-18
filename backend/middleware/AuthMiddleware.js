const User = require("../models/UserModel");
const jwt = require("jsonwebtoken");
const { tokenKey } = require("../config");

module.exports.requireUser = async (req, res, next) => {
  const unauthorized = () => res.status(401).json({ status: false, message: "Sign in to continue." });
  let claims;
  try {
    claims = jwt.verify(req.cookies.token, tokenKey, { algorithms: ["HS256"] });
  } catch {
    return unauthorized();
  }
  if (!/^[a-f0-9]{24}$/i.test(claims.id)) return unauthorized();
  req.user = await User.findById(claims.id).select("username").lean();
  if (!req.user) return unauthorized();
  next();
};
