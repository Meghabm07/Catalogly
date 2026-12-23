import { ApiError, apiClient } from './apiClient'
import { CategoriesSchema, ProductSchema, ProductsSchema } from './types'
import type { Product } from './types'

export type { Product } from './types'

export const productApi = {
  getFeaturedProducts: (): Promise<Product[]> =>
    apiClient.get('products/featured', ProductsSchema),
  getCategories: (): Promise<string[]> =>
    apiClient.get('categories', CategoriesSchema),
  getCategoryProducts: (category: string): Promise<Product[]> =>
    apiClient.get(
      `categories/${encodeURIComponent(category)}/products`,
      ProductsSchema,
    ),
  searchProducts: (query: string): Promise<Product[]> =>
    apiClient.get(
      `products/search?${new URLSearchParams({ q: query })}`,
      ProductsSchema,
    ),
  getProduct: (id: number): Promise<Product> => {
    if (!Number.isSafeInteger(id) || id < 1) {
      throw new ApiError('Product ID must be a positive integer', undefined)
    }

    return apiClient.get(`products/${id}`, ProductSchema)
  },
}
