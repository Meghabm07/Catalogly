import compression from "compression";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { loadAppConfig } from "./config/app.config.js";
import type { AppConfig } from "./config/app.config.js";
import { apiRouter } from "./routes/index.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { notFoundMiddleware } from "./middleware/not-found.middleware.js";
import { requestLoggerMiddleware } from "./middleware/request-logger.middleware.js";

export function createApp(config: AppConfig = loadAppConfig()) {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({ origin: config.clientOrigin }));
  app.use(compression());
  app.use(express.json());
  app.use(requestLoggerMiddleware);

  app.get("/health", (_req, res) => {
    res.status(200).json({
      status: "ok",
      service: "catalogly-server",
    });
  });

  app.use("/api", apiRouter);
  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}
