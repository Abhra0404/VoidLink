const { getRedisClient } = require("../config/redis");

const getCachedUrl = async (shortCode) => {
  const client = getRedisClient();
  if (!client) return null;

  try {
    const cached = await client.get(`url:${shortCode}`);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.error("Redis get error:", error);
    return null;
  }
};

const cacheUrl = async (shortCode, urlData, ttl = 3600) => {
  const client = getRedisClient();
  if (!client) return;

  try {
    await client.setEx(`url:${shortCode}`, ttl, JSON.stringify(urlData));
  } catch (error) {
    console.error("Redis set error:", error);
  }
};

const deleteCachedUrl = async (shortCode) => {
  const client = getRedisClient();
  if (!client) return;

  try {
    await client.del(`url:${shortCode}`);
  } catch (error) {
    console.error("Redis delete error:", error);
  }
};

module.exports = { getCachedUrl, cacheUrl, deleteCachedUrl };
