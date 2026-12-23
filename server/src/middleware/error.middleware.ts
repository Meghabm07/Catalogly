import type { ErrorRequestHandler } from "express";
import { logger } from "../config/logger.js";

export class HttpError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export const errorMiddleware: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next,
) => {
  const statusCode = error instanceof HttpError ? error.statusCode : 500;
  const message =
    error instanceof Error && statusCode < 500
      ? error.message
      : "Internal server error";

  if (statusCode >= 500) {
    logger.error("Request failed", {
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }

  res.status(statusCode).json({
    error: {
      status: statusCode,
      message,
    },
  });
};
