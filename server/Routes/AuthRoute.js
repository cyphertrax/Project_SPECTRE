const express = require('express');
const router = express.Router();

const { Signup, Login } = require("../Controllers/AuthController");
const userVerification = require("../Middlewares/AuthMiddleware");

// Auth Routes
router.post("/signup", Signup);
router.post("/login", Login);

// Protected Route Example
router.post("/protected", userVerification, (req, res) => {
    res.json({ message: "You are authorized!" });
});

module.exports = router;
