const requiredVars = ["MONGODB_URI"];
const missing = requiredVars.filter((key) => !process.env[key] || !process.env[key].trim());

if (missing.length > 0) {
  console.error(`Missing required environment variable(s): ${missing.join(", ")}`);
  process.exit(1);
}

const rawPort = process.env.PORT ?? "3000";
const port = Number(rawPort);

if (!Number.isInteger(port) || port <= 0 || port > 65535) {
  console.error(`Invalid PORT value: "${rawPort}". Must be an integer between 1 and 65535.`);
  process.exit(1);
}

const config = Object.freeze({
  mongodbUri: process.env.MONGODB_URI.trim(),
  port,
  nodeEnv: (process.env.NODE_ENV || "development").trim(),
});

export default config;
