import { describe, expect, it, vi } from 'vitest'
import { ApiError, apiClient } from './apiClient'
import { productApi } from './productApi'

describe('product API services', () => {
  it('encodes category and search values in backend requests', async () => {
    const get = vi.spyOn(apiClient, 'get').mockResolvedValue([])

    await productApi.getCategoryProducts('women/clothing')
    await productApi.searchProducts('blue shirt')

    expect(get.mock.calls[0][0]).toBe('categories/women%2Fclothing/products')
    expect(get.mock.calls[1][0]).toBe('products/search?q=blue+shirt')
  })

  it('rejects invalid product IDs before making a request', () => {
    const get = vi.spyOn(apiClient, 'get')

    expect(() => productApi.getProduct(0)).toThrow(ApiError)
    expect(get).not.toHaveBeenCalled()
  })
})
