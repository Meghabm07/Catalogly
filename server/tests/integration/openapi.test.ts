import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";

describe("OpenAPI documentation", () => {
  it("serves the OpenAPI specification for the product and category routes", async () => {
    const response = await request(createApp()).get("/api-docs.json");

    expect(response.status).toBe(200);
    expect(response.body.openapi).toBe("3.0.3");
    expect(Object.keys(response.body.paths)).toEqual([
      "/products/featured",
      "/products/search",
      "/products/{id}",
      "/categories",
      "/categories/{category}/products",
    ]);
  });

  it("serves the Swagger UI", async () => {
    const response = await request(createApp()).get("/api-docs/");

    expect(response.status).toBe(200);
    expect(response.text).toContain('id="swagger-ui"');
    expect(response.text).toContain("Catalogly API");
  });
});
