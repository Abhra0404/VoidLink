const express = require("express");
const { createShortUrl, getUserUrls, deleteUrl } = require("../controllers/urlController");
const { getUrlAnalytics } = require("../controllers/analyticsController");
const { protect } = require("../middleware/authMiddleware");
const { shortenLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

router.post("/shorten", protect, shortenLimiter, createShortUrl);
router.get("/urls", protect, getUserUrls);
router.get("/analytics/:shortCode", protect, getUrlAnalytics);
router.delete("/url/:id", protect, deleteUrl);

module.exports = router;
