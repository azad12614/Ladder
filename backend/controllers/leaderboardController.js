// backend/controllers/leaderboardController.js
const { createLeaderboard } = require("../utils/leaderboard");

const leaderboard = createLeaderboard();

exports.getLeaderboard = async (req, res) => {
  try {
    res.json(await leaderboard.get());
  } catch (err) {
    console.error("Leaderboard unavailable:", err.message);
    res.status(502).json({ message: "Codeforces is unavailable. Try again soon." });
  }
};
