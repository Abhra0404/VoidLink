const { nanoid } = require("nanoid");
const Url = require("../models/Url");
const geoip = require("geoip-lite");
const UAParser = require("ua-parser-js");
const { getCachedUrl, cacheUrl, deleteCachedUrl } = require("../services/redisService");

const isValidUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch (error) {
    return false;
  }
};

const createShortUrl = async (req, res, next) => {
  try {
    const { url, customAlias, expiryDate, password } = req.body;

    if (!url || !isValidUrl(url)) {
      res.status(400);
      return res.json({ message: "Invalid URL" });
    }

    let shortCode = customAlias || nanoid(6);

    if (customAlias) {
      const existing = await Url.findOne({ shortCode: customAlias });
      if (existing) {
        res.status(400);
        return res.json({ message: "Custom alias already taken" });
      }
    }

    const record = await Url.create({
      originalUrl: url,
      shortCode,
      customAlias: customAlias || undefined,
      user: req.user._id,
      expiryDate: expiryDate || undefined,
      password: password || undefined
    });

    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;
    res.status(201).json({ shortUrl: `${baseUrl}/${record.shortCode}` });
  } catch (error) {
    next(error);
  }
};

const redirectToOriginal = async (req, res, next) => {
  try {
    const { shortCode } = req.params;
    const { password } = req.body;

    let record = await getCachedUrl(shortCode);

    if (!record) {
      record = await Url.findOne({ shortCode });
      if (!record) {
        res.status(404);
        return res.json({ message: "Short URL not found" });
      }
    }

    if (record.expiryDate && new Date() > new Date(record.expiryDate)) {
      res.status(410);
      return res.json({ message: "This link has expired" });
    }

    if (record.password) {
      if (!password) {
        res.status(403);
        return res.json({ message: "Password required", requiresPassword: true });
      }

      const dbRecord = await Url.findOne({ shortCode });
      const isMatch = await dbRecord.matchPassword(password);
      if (!isMatch) {
        res.status(403);
        return res.json({ message: "Incorrect password" });
      }
    }

    const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress || "unknown";
    const geo = geoip.lookup(ip);
    const ua = UAParser(req.headers["user-agent"]);

    await Url.findOneAndUpdate(
      { shortCode },
      {
        $inc: { clicks: 1 },
        $push: {
          analytics: {
            ip,
            country: geo?.country || "Unknown",
            device: `${ua.device.type || "desktop"} - ${ua.browser.name || "Unknown"}`,
            timestamp: new Date()
          }
        }
      }
    );

    await cacheUrl(shortCode, { originalUrl: record.originalUrl, expiryDate: record.expiryDate, password: record.password });

    return res.redirect(record.originalUrl);
  } catch (error) {
    next(error);
  }
};

const getUserUrls = async (req, res, next) => {
  try {
    const urls = await Url.find({ user: req.user._id })
      .select("-analytics")
      .sort({ createdAt: -1 });

    res.json(urls);
  } catch (error) {
    next(error);
  }
};

const deleteUrl = async (req, res, next) => {
  try {
    const { id } = req.params;

    const record = await Url.findById(id);
    if (!record) {
      res.status(404);
      return res.json({ message: "URL not found" });
    }

    if (record.user.toString() !== req.user._id.toString()) {
      res.status(403);
      return res.json({ message: "Not authorized to delete this URL" });
    }

    await deleteCachedUrl(record.shortCode);
    await Url.findByIdAndDelete(id);

    res.json({ message: "URL deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createShortUrl,
  redirectToOriginal,
  getUserUrls,
  deleteUrl
};
