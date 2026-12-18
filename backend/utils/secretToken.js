const jwt = require("jsonwebtoken");
const { tokenKey, sessionSeconds } = require("../config");

module.exports.createSecretToken = (id) =>
  jwt.sign({ id }, tokenKey, { expiresIn: sessionSeconds });
