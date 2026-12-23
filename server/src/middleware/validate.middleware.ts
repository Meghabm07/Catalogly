import type { RequestHandler } from "express";
import type { z } from "zod";
import { HttpError } from "../utils/http-error.js";

export function validateBody(schema: z.ZodType): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const message = result.error.issues
        .map((issue) => {
          const path = issue.path.length > 0 ? issue.path.join(".") : "body";
          return `${path}: ${issue.message}`;
        })
        .join("; ");

      next(new HttpError(400, message));
      return;
    }

    req.body = result.data;
    next();
  };
}

export function validateParams(schema: z.ZodType): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      const message = result.error.issues
        .map((issue) => {
          const path = issue.path.length > 0 ? issue.path.join(".") : "params";
          return `${path}: ${issue.message}`;
        })
        .join("; ");

      next(new HttpError(400, message));
      return;
    }

    next();
  };
}
