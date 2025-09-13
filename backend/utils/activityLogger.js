// utils/logger.js
const LogSchema = require("../models/LogSchema");

async function createLog({
  userId,
  username,
  activity,
  description,
  status = "info",
}) {
  try {
    // Dynamically import nanoid (ESM) in CommonJS environment
    const { nanoid } = await import("nanoid");

    const log = await LogSchema.create({
      logId: "LOG-" + nanoid(10),
      userId,
      username,
      activity,
      description,
      status,
    });

    return log;
  } catch (error) {
    console.error("Logger Error:", error.message);
  }
}

module.exports = { createLog };
