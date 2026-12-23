import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import type { Product } from '../../../services/api/productApi'
import { ApiError } from '../../../services/api/apiClient'
import { productApi } from '../../../services/api/productApi'
import { ProductDetailsPage } from './ProductDetailsPage'

const product: Product = {
  id: 8,
  title: 'Lightweight Jacket',
  description: 'A versatile jacket for cooler days.',
  price: 64.5,
  image: 'https://example.com/jacket.jpg',
  category: 'clothing',
  rating: { rate: 4.4, count: 18 },
}

function renderProductDetails(path = '/products/8') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<ProductDetailsPage />} path="/products/:id" />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProductDetailsPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  it('loads the matching product details and enquiry action', async () => {
    const getProduct = vi
      .spyOn(productApi, 'getProduct')
      .mockResolvedValue(product)

    renderProductDetails()

    expect(
      await screen.findByRole('heading', { name: product.title }),
    ).toBeInTheDocument()
    expect(screen.getByRole('img', { name: product.title })).toHaveAttribute(
      'src',
      product.image,
    )
    expect(screen.getByText('$64.50')).toBeInTheDocument()
    expect(
      screen.getByText('A versatile jacket for cooler days.'),
    ).toBeInTheDocument()
    expect(
      screen.getByLabelText(/Rated 4.4 out of 5 from 18 reviews/),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Enquire about this product' }),
    ).toHaveAttribute('href', '/products/8/enquire')
    expect(getProduct).toHaveBeenCalledWith(8)
  })

  it('shows a clear unavailable state for an unknown product', async () => {
    vi.spyOn(productApi, 'getProduct').mockRejectedValue(
      new ApiError('Product not found', 404),
    )

    renderProductDetails()

    expect(
      await screen.findByRole('heading', {
        name: "We couldn't load this product",
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'This product could not be found.',
    )
  })

  it('shows API failures and provides a way back to the catalogue', async () => {
    vi.spyOn(productApi, 'getProduct').mockRejectedValue(
      new Error('Catalogue API is unavailable'),
    )

    renderProductDetails()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Catalogue API is unavailable',
    )
    expect(
      screen.getByRole('link', { name: 'Back to catalogue' }),
    ).toHaveAttribute('href', '/')
  })

  it('rejects invalid IDs without making an API request', async () => {
    const getProduct = vi.spyOn(productApi, 'getProduct')

    renderProductDetails('/products/not-an-id')

    expect(
      await screen.findByRole('heading', {
        name: "We couldn't find that product",
      }),
    ).toBeInTheDocument()
    expect(getProduct).not.toHaveBeenCalled()
  })
})
