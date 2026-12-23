import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";

describe("server app", () => {
  it("returns a successful health response", async () => {
    const response = await request(createApp()).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: "ok",
      service: "catalogly-server",
    });
  });

  it("returns a structured not-found response", async () => {
    const response = await request(createApp()).get("/missing");

    expect(response.status).toBe(404);
    expect(response.body.error).toEqual({
      status: 404,
      message: "Route not found: GET /missing",
    });
  });
});
