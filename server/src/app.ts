import compression from "compression";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { readFileSync } from "node:fs";
import swaggerUi from "swagger-ui-express";
import { parse } from "yaml";
import { loadAppConfig } from "./config/app.config.js";
import type { AppConfig } from "./config/app.config.js";
import { createEnquiryRateLimit } from "./middleware/enquiry-rate-limit.middleware.js";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { notFoundMiddleware } from "./middleware/not-found.middleware.js";
import { requestLoggerMiddleware } from "./middleware/request-logger.middleware.js";
import { apiRouter } from "./routes/index.js";

const openApiSpec = parse(
  readFileSync(new URL("../openapi.yaml", import.meta.url), "utf8"),
);

export function createApp(config: AppConfig = loadAppConfig()) {
  const app = express();

  app.disable("x-powered-by");
  if (config.trustProxyHops > 0) {
    app.set("trust proxy", config.trustProxyHops);
  }
  app.use(helmet());
  app.use(cors({ origin: config.clientOrigin }));
  app.use(compression());
  app.use(express.json());
  app.use(requestLoggerMiddleware);
  app.post("/api/enquiries", createEnquiryRateLimit());

  app.get("/api-docs.json", (_req, res) => {
    res.json(openApiSpec);
  });
  app.use(
    "/api-docs",
    helmet({
      contentSecurityPolicy: {
        directives: {
          "default-src": ["'self'"],
          "script-src": ["'self'", "'unsafe-inline'"],
          "style-src": ["'self'", "'unsafe-inline'"],
          "img-src": ["'self'", "data:", "https:"],
          "connect-src": ["'self'"],
        },
      },
    }),
    ...swaggerUi.serve,
    swaggerUi.setup(openApiSpec, { customSiteTitle: "Catalogly API" }),
  );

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
