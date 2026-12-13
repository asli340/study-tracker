import mongoose from "mongoose";
import config from "./config.js";
import app from "./app.js";

async function start() {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log("Connected to MongoDB");

    const server = app.listen(config.port, "0.0.0.0", () => {
      console.log(`Server listening on http://0.0.0.0:${config.port} (${config.nodeEnv})`);
    });

    const shutdown = async () => {
      server.close(async () => {
        await mongoose.disconnect();
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

start();
