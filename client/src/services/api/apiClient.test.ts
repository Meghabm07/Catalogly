import { describe, expect, it, vi } from 'vitest'
import { ApiError, createApiClient } from './apiClient'
import { CategoriesSchema, ProductsSchema } from './types'

const product = {
  id: 1,
  title: 'Test product',
  description: 'A test product',
  price: 10,
  image: 'https://example.test/product.jpg',
  category: 'test',
  rating: { rate: 4.5, count: 10 },
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('catalogue API client', () => {
  it('uses the configured base URL and validates successful responses', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse([product]))
    const client = createApiClient('http://localhost:3001/api', fetcher)

    await expect(
      client.get('products/featured', ProductsSchema),
    ).resolves.toEqual([product])
    expect(fetcher).toHaveBeenCalledOnce()
    expect(String(fetcher.mock.calls[0][0])).toBe(
      'http://localhost:3001/api/products/featured',
    )
  })

  it('surfaces backend errors and rejects malformed success responses', async () => {
    const failedFetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        jsonResponse(
          { error: { status: 502, message: 'Product service unavailable' } },
          502,
        ),
      )
    const failedClient = createApiClient(
      'http://localhost:3001/api',
      failedFetcher,
    )

    await expect(
      failedClient.get('categories', CategoriesSchema),
    ).rejects.toMatchObject({
      name: 'ApiError',
      status: 502,
      message: 'Product service unavailable',
    })

    const malformedFetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse([{ id: 'not-a-number' }]))
    const malformedClient = createApiClient(
      'http://localhost:3001/api',
      malformedFetcher,
    )

    await expect(
      malformedClient.get('products/featured', ProductsSchema),
    ).rejects.toBeInstanceOf(ApiError)
  })

  it('reports network failures instead of returning fallback data', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new Error('Connection refused'))
    const client = createApiClient('http://localhost:3001/api', fetcher)

    await expect(
      client.get('categories', CategoriesSchema),
    ).rejects.toMatchObject({
      name: 'ApiError',
      message: 'Could not reach the catalogue API: Connection refused',
    })
  })
})
