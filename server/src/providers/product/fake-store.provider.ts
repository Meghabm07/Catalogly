import { z } from "zod";
import { HttpError } from "../../utils/http-error.js";
import type { ProductRepository } from "./product-provider.interface.js";

const ProductSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().trim().min(1),
  description: z.string(),
  price: z.number().nonnegative(),
  image: z.string().url(),
  category: z.string().trim().min(1),
  rating: z.object({
    rate: z.number().min(0).max(5),
    count: z.number().int().nonnegative(),
  }),
});

const ProductsSchema = z.array(ProductSchema);

// This MVP adapter isolates Fake Store API details so a product microservice can replace it later.
export class FakeStoreProductRepository implements ProductRepository {
  constructor(
    private readonly baseUrl: string,
    private readonly fetcher: typeof fetch = fetch,
    private readonly timeoutMs = 10_000,
  ) {}

  async findAll() {
    const payload = await this.request("/products");
    const result = ProductsSchema.safeParse(payload);

    if (!result.success) {
      throw new HttpError(502, "Product service returned invalid product data");
    }

    return result.data;
  }

  async findById(id: number) {
    const payload = await this.request(`/products/${id}`, true);
    if (payload === undefined) {
      return undefined;
    }

    const result = ProductSchema.safeParse(payload);
    if (!result.success) {
      throw new HttpError(502, "Product service returned invalid product data");
    }

    return result.data;
  }

  private async request(path: string, allowNotFound = false): Promise<unknown> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const baseUrl = this.baseUrl.replace(/\/+$/, "");
      let response: Response;
      try {
        response = await this.fetcher(
          new URL(path.replace(/^\/+/, ""), `${baseUrl}/`),
          { signal: controller.signal },
        );
      } catch {
        if (controller.signal.aborted) {
          throw new HttpError(504, "Product service request timed out");
        }
        throw new HttpError(502, "Product service is unavailable");
      }

      if (allowNotFound && response.status === 404) {
        return undefined;
      }
      if (response.status === 429) {
        throw new HttpError(503, "Product service rate limit exceeded");
      }
      if (response.status >= 500) {
        throw new HttpError(503, "Product service is temporarily unavailable");
      }
      if (!response.ok) {
        throw new HttpError(
          502,
          `Product service returned HTTP ${response.status}`,
        );
      }

      try {
        return await response.json();
      } catch {
        if (controller.signal.aborted) {
          throw new HttpError(504, "Product service request timed out");
        }
        throw new HttpError(502, "Product service returned invalid JSON");
      }
    } finally {
      clearTimeout(timeout);
    }
  }
}
