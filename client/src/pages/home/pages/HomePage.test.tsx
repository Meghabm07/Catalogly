import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Product } from '../../../services/api/productApi'
import { productApi } from '../../../services/api/productApi'
import { HomePage } from './HomePage'

const featuredProducts: Product[] = [
  {
    id: 1,
    title: 'Everyday Rucksack',
    description: 'A practical bag for daily use.',
    price: 109.95,
    image: 'https://example.com/rucksack.jpg',
    category: 'bags',
    rating: { rate: 4.2, count: 120 },
  },
  {
    id: 2,
    title: 'Classic Denim Jacket',
    description: 'A comfortable denim jacket.',
    price: 55.99,
    image: 'https://example.com/jacket.jpg',
    category: 'clothing',
    rating: { rate: 4.5, count: 85 },
  },
]

describe('HomePage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  it('shows loading while the featured products are being fetched', () => {
    vi.spyOn(productApi, 'getFeaturedProducts').mockReturnValue(
      new Promise(() => {}),
    )

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading featured products...',
    )
  })

  it('renders the available products and links each tile to its details', async () => {
    vi.spyOn(productApi, 'getFeaturedProducts').mockResolvedValue(
      featuredProducts,
    )

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    expect(
      await screen.findByText('Showing 2 of 5 featured products.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: 'Everyday Rucksack' }),
    ).toHaveAttribute('src', featuredProducts[0].image)
    expect(screen.getByText('$109.95')).toBeInTheDocument()
    expect(screen.getByText('$55.99')).toBeInTheDocument()
    expect(screen.getAllByText('View Details')).toHaveLength(2)
    expect(
      screen.getByRole('link', { name: /Everyday Rucksack/ }),
    ).toHaveAttribute('href', '/products/1')
    expect(
      screen.getByRole('link', { name: /Classic Denim Jacket/ }),
    ).toHaveAttribute('href', '/products/2')
    expect(
      screen.getByRole('link', { name: 'Browse categories' }),
    ).toHaveAttribute('href', '/categories')
    expect(
      screen.getByRole('link', { name: 'Search products' }),
    ).toHaveAttribute('href', '/search')
  })

  it('shows an explicit message when there are no featured products', async () => {
    vi.spyOn(productApi, 'getFeaturedProducts').mockResolvedValue([])

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    expect(
      await screen.findByText('No featured products are available right now.'),
    ).toBeInTheDocument()
  })

  it('shows the API error instead of hiding a failed request', async () => {
    vi.spyOn(productApi, 'getFeaturedProducts').mockRejectedValue(
      new Error('Catalogue API is unavailable'),
    )

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Catalogue API is unavailable',
    )
  })
})
