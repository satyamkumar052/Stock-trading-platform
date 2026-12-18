const router = require("express").Router();
const express = require("express");
const { Signup, Login, openSession, logout } = require("../controller/AuthController");
const { requireUser } = require("../middleware/AuthMiddleware");

router.post("/signup", Signup);
router.post("/login", Login);
router.post("/session", express.urlencoded({ extended: false, limit: "1kb" }), openSession);
router.post("/logout", logout);
router.route("/verify").get(requireUser, verify).post(requireUser, verify);

function verify(req, res) {
  res.json({ status: true, user: req.user.username });
}

module.exports = router;
