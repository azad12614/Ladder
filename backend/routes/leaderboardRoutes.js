// backend/routes/leaderboardRoutes.js
const express = require("express");
const router = express.Router();
const { getLeaderboard } = require("../controllers/leaderboardController");

router.get("/", getLeaderboard); // public

module.exports = router;
