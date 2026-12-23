import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../../src/app.js";
import type { Product } from "../../src/types/product.types.js";

function makeProduct(
  id: number,
  category = "apparel",
  rate = 3,
  title = `Product ${id}`,
  description = `Description ${id}`,
): Product {
  return {
    id,
    title,
    description,
    price: id * 10,
    image: `https://example.test/products/${id}.jpg`,
    category,
    rating: { rate, count: id * 2 },
  };
}

const products = [
  makeProduct(1, "apparel", 2, "Silk wrap", "Lightweight"),
  makeProduct(2, "apparel", 5),
  makeProduct(3, "apparel", 4),
  makeProduct(4, "apparel", 1),
  makeProduct(5, "apparel", 3),
  makeProduct(6, "apparel", 4.5),
  makeProduct(7, "electronics", 4.8, "Camera", "A compact travel camera"),
];

function response(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const fetcher = vi.fn<typeof fetch>(async (input) => {
  const url = input instanceof URL ? input : new URL(input.toString());
  if (url.pathname === "/products") {
    return response(products);
  }

  const id = Number(url.pathname.split("/").at(-1));
  const product = products.find((candidate) => candidate.id === id);
  return product ? response(product) : new Response(null, { status: 404 });
});

beforeEach(() => {
  fetcher.mockClear();
  vi.stubGlobal("fetch", fetcher);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("product and category API", () => {
  it("returns featured products in configured ID order", async () => {
    const result = await request(createApp()).get("/api/products/featured");

    expect(result.status).toBe(200);
    expect(result.body.map((product: Product) => product.id)).toEqual([
      1, 2, 3, 4, 5,
    ]);
  });

  it("derives unique, sorted categories from available products", async () => {
    const result = await request(createApp()).get("/api/categories");

    expect(result.status).toBe(200);
    expect(result.body).toEqual(["Apparel", "Electronics"]);
  });

  it("ranks the five highest-rated category products first without duplicates", async () => {
    const result = await request(createApp()).get(
      "/api/categories/APPAREL/products",
    );

    expect(result.status).toBe(200);
    expect(result.body.map((product: Product) => product.id)).toEqual([
      2, 6, 3, 5, 1, 4,
    ]);
  });

  it("breaks equal rating ties by rating count in descending order", async () => {
    fetcher.mockResolvedValueOnce(
      response([
        makeProduct(11, "apparel", 4),
        makeProduct(15, "apparel", 4),
        makeProduct(13, "apparel", 4),
      ]),
    );

    const result = await request(createApp()).get(
      "/api/categories/apparel/products",
    );

    expect(result.status).toBe(200);
    expect(result.body.map((product: Product) => product.id)).toEqual([
      15, 13, 11,
    ]);
  });

  it("removes duplicate product IDs from category results", async () => {
    fetcher.mockResolvedValueOnce(response([...products, products[0]]));

    const result = await request(createApp()).get(
      "/api/categories/apparel/products",
    );

    expect(result.body.map((product: Product) => product.id)).toEqual([
      2, 6, 3, 5, 1, 4,
    ]);
  });

  it("searches case-insensitively across titles, descriptions, and categories", async () => {
    const app = createApp();
    const titleMatch = await request(app).get(
      "/api/products/search?q=sIlK%20wRaP",
    );
    const descriptionMatch = await request(app).get(
      "/api/products/search?q=travel%20camera",
    );
    const categoryMatch = await request(app).get(
      "/api/products/search?q=ELECTRONICS",
    );

    expect(titleMatch.body.map((product: Product) => product.id)).toEqual([1]);
    expect(descriptionMatch.body.map((product: Product) => product.id)).toEqual(
      [7],
    );
    expect(categoryMatch.body.map((product: Product) => product.id)).toEqual([
      7,
    ]);
  });

  it("rejects empty searches and returns an empty list for unmatched searches", async () => {
    const app = createApp();
    const empty = await request(app).get("/api/products/search?q=%20");
    const unmatched = await request(app).get(
      "/api/products/search?q=no-such-product",
    );

    expect(empty.status).toBe(400);
    expect(empty.body.error.message).toMatch(/non-empty search query/);
    expect(unmatched.status).toBe(200);
    expect(unmatched.body).toEqual([]);
  });

  it("returns product details and a clear not-found error", async () => {
    const app = createApp();
    const found = await request(app).get("/api/products/7");
    const missing = await request(app).get("/api/products/999");

    expect(found.status).toBe(200);
    expect(found.body.id).toBe(7);
    expect(missing.status).toBe(404);
    expect(missing.body.error.message).toBe("Product not found");
  });

  it("validates product IDs before contacting the product provider", async () => {
    const app = createApp();
    const invalid = await request(app).get("/api/products/not-an-id");
    const tooLarge = await request(app).get(
      "/api/products/999999999999999999999999",
    );

    expect(invalid.status).toBe(400);
    expect(tooLarge.status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("rejects empty category parameters before contacting the provider", async () => {
    const result = await request(createApp()).get(
      "/api/categories/%20/products",
    );

    expect(result.status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("reports temporarily unavailable upstream services", async () => {
    fetcher.mockResolvedValueOnce(
      new Response(null, { status: 503, statusText: "Unavailable" }),
    );

    const result = await request(createApp()).get("/api/products/featured");

    expect(result.status).toBe(503);
    expect(result.body.error.message).toBe(
      "Product service is temporarily unavailable",
    );
  });
});
