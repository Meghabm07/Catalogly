import { z } from 'zod'
import { CategoriesSchema, ProductSchema, ProductsSchema } from './types'
import type { Product } from './types'

const DEFAULT_API_BASE_URL = 'http://localhost:3001/api'

export class ApiError extends Error {
  readonly status: number | undefined

  constructor(
    message: string,
    status: number | undefined,
    options?: ErrorOptions,
  ) {
    super(message, options)
    this.name = 'ApiError'
    this.status = status
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function getErrorMessage(payload: unknown): string | undefined {
  if (!isRecord(payload) || !isRecord(payload.error)) {
    return undefined
  }

  return typeof payload.error.message === 'string'
    ? payload.error.message
    : undefined
}

export function createApiClient(
  baseUrl = import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL,
  fetcher: typeof fetch = fetch,
) {
  let base: URL
  try {
    base = new URL(`${baseUrl.replace(/\/+$/, '')}/`)
  } catch (error) {
    throw new ApiError('VITE_API_BASE_URL must be a valid URL', undefined, {
      cause: error,
    })
  }

  if (base.protocol !== 'http:' && base.protocol !== 'https:') {
    throw new ApiError('VITE_API_BASE_URL must use HTTP or HTTPS', undefined)
  }

  async function get<T>(path: string, schema: z.ZodType<T>): Promise<T> {
    const url = new URL(path, base)
    let response: Response

    try {
      response = await fetcher(url, {
        headers: { Accept: 'application/json' },
      })
    } catch (error) {
      const details =
        error instanceof Error
          ? `: ${error.message}`
          : ' due to a network error'
      throw new ApiError(
        `Could not reach the catalogue API${details}`,
        undefined,
        {
          cause: error,
        },
      )
    }

    let payload: unknown
    try {
      payload = await response.json()
    } catch {
      const message = response.ok
        ? 'The catalogue API returned invalid JSON'
        : `The catalogue API request failed with status ${response.status}`
      throw new ApiError(message, response.status)
    }

    if (!response.ok) {
      throw new ApiError(
        getErrorMessage(payload) ??
          `The catalogue API request failed with status ${response.status}`,
        response.status,
      )
    }

    const result = schema.safeParse(payload)
    if (!result.success) {
      throw new ApiError(
        'The catalogue API returned data in an unexpected format',
        response.status,
      )
    }

    return result.data
  }

  return {
    getFeaturedProducts: (): Promise<Product[]> =>
      get('products/featured', ProductsSchema),
    getCategories: (): Promise<string[]> => get('categories', CategoriesSchema),
    getCategoryProducts: (category: string): Promise<Product[]> =>
      get(
        `categories/${encodeURIComponent(category)}/products`,
        ProductsSchema,
      ),
    searchProducts: (query: string): Promise<Product[]> =>
      get(
        `products/search?${new URLSearchParams({ q: query })}`,
        ProductsSchema,
      ),
    getProduct: (id: number): Promise<Product> => {
      if (!Number.isSafeInteger(id) || id < 1) {
        throw new ApiError('Product ID must be a positive integer', undefined)
      }

      return get(`products/${id}`, ProductSchema)
    },
  }
}

export const apiClient = createApiClient()
