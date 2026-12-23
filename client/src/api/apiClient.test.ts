import { describe, expect, it, vi } from 'vitest'
import { ApiError, createApiClient } from './apiClient'
import type { Product } from './types'

const product: Product = {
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
  it('uses the configured API base URL and validates product responses', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse([product]))
    const client = createApiClient('http://localhost:3001/api', fetcher)

    await expect(client.getFeaturedProducts()).resolves.toEqual([product])
    expect(fetcher).toHaveBeenCalledOnce()
    expect(String(fetcher.mock.calls[0][0])).toBe(
      'http://localhost:3001/api/products/featured',
    )
  })

  it('encodes category and search parameters in backend requests', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockImplementation(async () => jsonResponse([]))
    const client = createApiClient('http://localhost:3001/api', fetcher)

    await client.getCategoryProducts('women/clothing')
    await client.searchProducts('blue shirt')

    expect(String(fetcher.mock.calls[0][0])).toBe(
      'http://localhost:3001/api/categories/women%2Fclothing/products',
    )
    expect(String(fetcher.mock.calls[1][0])).toBe(
      'http://localhost:3001/api/products/search?q=blue+shirt',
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

    await expect(failedClient.getCategories()).rejects.toMatchObject({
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

    await expect(malformedClient.getFeaturedProducts()).rejects.toBeInstanceOf(
      ApiError,
    )
  })

  it('reports network failures without returning fallback data', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new Error('Connection refused'))
    const client = createApiClient('http://localhost:3001/api', fetcher)

    await expect(client.getCategories()).rejects.toMatchObject({
      name: 'ApiError',
      message: 'Could not reach the catalogue API: Connection refused',
    })
  })
})
