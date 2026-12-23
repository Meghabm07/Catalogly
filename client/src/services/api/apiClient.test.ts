import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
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

  it('resolves a relative base URL against the current origin', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([]))
    const client = createApiClient('/api', fetcher)

    await client.get('categories', CategoriesSchema)

    expect(String(fetcher.mock.calls[0][0])).toBe(
      new URL('/api/categories', window.location.origin).toString(),
    )
  })

  it('sends JSON requests with POST and validates the response', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ message: 'Enquiry sent.' }, 201))
    const client = createApiClient('http://localhost:3001/api', fetcher)
    const payload = {
      productId: 8,
      name: 'Alex Customer',
      email: 'alex@example.com',
      phone: '+1 555 123 4567',
    }

    await expect(
      client.post('enquiries', payload, z.object({ message: z.string() })),
    ).resolves.toEqual({ message: 'Enquiry sent.' })
    const [url, options] = fetcher.mock.calls[0]
    expect(String(url)).toBe('http://localhost:3001/api/enquiries')
    expect(options?.method).toBe('POST')
    expect(new Headers(options?.headers).get('Accept')).toBe('application/json')
    expect(new Headers(options?.headers).get('Content-Type')).toBe(
      'application/json',
    )
    expect(options?.body).toBe(JSON.stringify(payload))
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
