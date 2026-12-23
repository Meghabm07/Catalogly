import { describe, expect, it, vi } from "vitest";
import { FakeStoreProductRepository } from "../../src/providers/product/fake-store.provider.js";

const product = {
  id: 1,
  title: "Test product",
  description: "A test product",
  price: 10,
  image: "https://example.test/product.jpg",
  category: "test",
  rating: { rate: 4.5, count: 10 },
};

describe("FakeStoreProductRepository", () => {
  it("normalizes the provider response and requests the products endpoint", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify([{ ...product, extra: "discarded" }]), {
        status: 200,
      }),
    );
    const repository = new FakeStoreProductRepository(
      "https://fakestoreapi.com/",
      fetcher,
    );

    const result = await repository.findAll();

    expect(result).toEqual([product]);
    expect(fetcher).toHaveBeenCalledWith(
      new URL("https://fakestoreapi.com/products"),
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  it("aborts an upstream request that exceeds its timeout", async () => {
    const fetcher = vi.fn<typeof fetch>(
      (_input, init) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener(
            "abort",
            () => reject(new Error("Aborted")),
            { once: true },
          );
        }),
    );
    const repository = new FakeStoreProductRepository(
      "https://fakestoreapi.com",
      fetcher,
      5,
    );

    await expect(repository.findById(1)).rejects.toMatchObject({
      statusCode: 504,
      message: "Product service request timed out",
    });
  });

  it("returns undefined when the upstream detail endpoint returns 404", async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(null, { status: 404 }));
    const repository = new FakeStoreProductRepository(
      "https://fakestoreapi.com",
      fetcher,
    );

    await expect(repository.findById(999)).resolves.toBeUndefined();
  });

  it("maps upstream transient failures to 503 and invalid data to 502", async () => {
    const failedFetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(null, { status: 503 }));
    const failedRepository = new FakeStoreProductRepository(
      "https://fakestoreapi.com",
      failedFetcher,
    );

    await expect(failedRepository.findAll()).rejects.toMatchObject({
      statusCode: 503,
      message: "Product service is temporarily unavailable",
    });

    const rateLimitedFetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(null, { status: 429 }));
    const rateLimitedRepository = new FakeStoreProductRepository(
      "https://fakestoreapi.com",
      rateLimitedFetcher,
    );

    await expect(rateLimitedRepository.findAll()).rejects.toMatchObject({
      statusCode: 503,
      message: "Product service rate limit exceeded",
    });

    const invalidFetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response(JSON.stringify([{ id: "invalid" }]), { status: 200 }),
      );
    const invalidRepository = new FakeStoreProductRepository(
      "https://fakestoreapi.com",
      invalidFetcher,
    );

    await expect(invalidRepository.findAll()).rejects.toMatchObject({
      statusCode: 502,
      message: "Product service returned invalid product data",
    });
  });
});
