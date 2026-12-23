import type { Server } from "node:http";
import { logger } from "../config/logger.js";

const SHUTDOWN_TIMEOUT_MS = 10_000;

interface SignalSource {
  once(signal: "SIGINT" | "SIGTERM", listener: () => void): unknown;
}

export function closeHttpServer(
  server: Server,
  signal: NodeJS.Signals,
  timeoutMs = SHUTDOWN_TIMEOUT_MS,
): Promise<void> {
  logger.info("Graceful shutdown started", { signal });

  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      logger.error("Graceful shutdown timed out; closing active connections", {
        timeoutMs,
      });
      server.closeAllConnections();
    }, timeoutMs);
    timeout.unref();

    server.close((error) => {
      clearTimeout(timeout);

      if (error) {
        reject(error);
        return;
      }

      logger.info("HTTP server closed", { signal });
      resolve();
    });
    server.closeIdleConnections();
  });
}

export function registerShutdownHandlers(
  server: Server,
  signals: SignalSource = process,
): void {
  let shutdownStarted = false;

  const shutdown = (signal: NodeJS.Signals) => {
    if (shutdownStarted) {
      return;
    }

    shutdownStarted = true;
    void closeHttpServer(server, signal).catch((error: unknown) => {
      logger.error("Graceful shutdown failed", {
        error: error instanceof Error ? error.message : "Unknown error",
      });
      process.exitCode = 1;
    });
  };

  signals.once("SIGINT", () => shutdown("SIGINT"));
  signals.once("SIGTERM", () => shutdown("SIGTERM"));
}
