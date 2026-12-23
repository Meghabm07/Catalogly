import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";

describe("OpenAPI documentation", () => {
  it("serves the OpenAPI specification for catalogue and enquiry routes", async () => {
    const response = await request(createApp()).get("/api-docs.json");

    expect(response.status).toBe(200);
    expect(response.body.openapi).toBe("3.0.3");
    expect(Object.keys(response.body.paths)).toEqual([
      "/products/featured",
      "/products/search",
      "/products/{id}",
      "/categories",
      "/categories/{category}/products",
      "/enquiries",
    ]);
    expect(response.body.paths["/enquiries"].post.requestBody.required).toBe(
      true,
    );
    expect(
      response.body.paths["/enquiries"].post.responses["404"],
    ).toBeDefined();
    expect(
      response.body.paths["/enquiries"].post.responses["429"],
    ).toBeDefined();
    expect(
      response.body.paths["/enquiries"].post.responses["502"],
    ).toBeDefined();
    expect(
      response.body.paths["/enquiries"].post.responses["503"],
    ).toBeDefined();
    expect(
      response.body.paths["/enquiries"].post.responses["504"],
    ).toBeDefined();
    expect(response.body.components.schemas.EnquiryRequest.required).toEqual([
      "productId",
      "name",
      "email",
      "message",
    ]);
    expect(
      response.body.paths["/products/featured"].get.responses["504"],
    ).toBeDefined();
  });

  it("serves the Swagger UI", async () => {
    const response = await request(createApp()).get("/api-docs/");

    expect(response.status).toBe(200);
    expect(response.text).toContain('id="swagger-ui"');
    expect(response.text).toContain("Catalogly API");
  });
});
