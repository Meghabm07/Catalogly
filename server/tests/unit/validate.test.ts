import express from "express";
import request from "supertest";
import { z } from "zod";
import { describe, expect, it } from "vitest";
import { errorMiddleware } from "../../src/middleware/error.middleware.js";
import { validateBody } from "../../src/middleware/validate.middleware.js";

describe("validateBody", () => {
  const app = express();
  app.use(express.json());
  app.post(
    "/test",
    validateBody(z.object({ name: z.string().min(1) })),
    (req, res) => {
      res.json(req.body);
    },
  );
  app.use(errorMiddleware);

  it("returns a client error for an invalid body", async () => {
    const response = await request(app).post("/test").send({ name: "" });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toContain("name");
  });

  it("passes the validated body to the route", async () => {
    const response = await request(app).post("/test").send({ name: "Ada" });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ name: "Ada" });
  });
});
