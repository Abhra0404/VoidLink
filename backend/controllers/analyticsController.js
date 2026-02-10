const Url = require("../models/Url");

const getUrlAnalytics = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    const record = await Url.findOne({ shortCode });
    if (!record) {
      res.status(404);
      return res.json({ message: "Short URL not found" });
    }

    if (record.user.toString() !== req.user._id.toString()) {
      res.status(403);
      return res.json({ message: "Not authorized to view analytics" });
    }

    const clicksByDate = {};
    const countryCount = {};
    const deviceCount = {};

    record.analytics.forEach((entry) => {
      const date = entry.timestamp.toISOString().split("T")[0];
      clicksByDate[date] = (clicksByDate[date] || 0) + 1;

      countryCount[entry.country] = (countryCount[entry.country] || 0) + 1;
      deviceCount[entry.device] = (deviceCount[entry.device] || 0) + 1;
    });

    const clicksByDateArray = Object.entries(clicksByDate)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    const topCountries = Object.entries(countryCount)
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const devices = Object.entries(deviceCount)
      .map(([device, count]) => ({ device, count }))
      .sort((a, b) => b.count - a.count);

    res.json({
      originalUrl: record.originalUrl,
      shortCode: record.shortCode,
      totalClicks: record.clicks,
      clicksByDate: clicksByDateArray,
      topCountries,
      devices,
      createdAt: record.createdAt,
      expiryDate: record.expiryDate
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUrlAnalytics };
