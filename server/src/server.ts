import "dotenv/config";
import { createApp } from "./app.js";
import { loadAppConfig } from "./config/app.config.js";
import { logger } from "./config/logger.js";
import { registerShutdownHandlers } from "./utils/graceful-shutdown.js";

try {
  const config = loadAppConfig();
  const app = createApp(config);

  const server = app.listen(config.port, () => {
    logger.info("Server started", {
      port: config.port,
      environment: config.nodeEnv,
    });
  });

  server.on("error", (error: Error) => {
    logger.error("HTTP server error", { error: error.message });
    process.exitCode = 1;
  });
  registerShutdownHandlers(server);
} catch (error) {
  const message =
    error instanceof Error ? error.message : "Unknown startup error";
  logger.error("Server configuration error", { error: message });
  process.exitCode = 1;
}
