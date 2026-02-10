const { createClient } = require("redis");

let redisClient;

const connectRedis = async () => {
  if (!process.env.REDIS_URL) {
    console.log("Redis URL not provided, skipping Redis connection");
    return null;
  }

  try {
    redisClient = createClient({
      url: process.env.REDIS_URL
    });

    redisClient.on("error", (err) => console.error("Redis error:", err));

    await redisClient.connect();
    console.log("Redis connected");
    return redisClient;
  } catch (error) {
    console.error("Redis connection failed:", error.message);
    return null;
  }
};

const getRedisClient = () => redisClient;

module.exports = { connectRedis, getRedisClient };
