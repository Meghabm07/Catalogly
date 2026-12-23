import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Product } from '../../../services/api/productApi'
import { productApi } from '../../../services/api/productApi'
import { SearchPage } from './SearchPage'

const products: Product[] = [
  {
    id: 8,
    title: 'Lightweight Jacket',
    description: 'A versatile jacket.',
    price: 64.5,
    image: 'https://example.com/jacket.jpg',
    category: 'clothing',
    rating: { rate: 4.4, count: 18 },
  },
]

function renderSearchPage() {
  return render(
    <MemoryRouter>
      <SearchPage />
    </MemoryRouter>,
  )
}

function deferred<T>() {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise
  })

  return { promise, resolve }
}

describe('SearchPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  it('does not send an empty or whitespace-only search', async () => {
    const user = userEvent.setup()
    const searchProducts = vi.spyOn(productApi, 'searchProducts')

    renderSearchPage()

    await user.type(
      screen.getByRole('searchbox', { name: 'Search products' }),
      '   ',
    )
    await user.click(screen.getByRole('button', { name: 'Search' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Enter a search term to find products.',
    )
    expect(searchProducts).not.toHaveBeenCalled()
  })

  it('submits the trimmed query on click and renders only returned products', async () => {
    const user = userEvent.setup()
    const searchProducts = vi
      .spyOn(productApi, 'searchProducts')
      .mockResolvedValue(products)

    renderSearchPage()

    await user.type(
      screen.getByRole('searchbox', { name: 'Search products' }),
      '  jacket  ',
    )

    expect(searchProducts).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Search' }))

    expect(searchProducts).toHaveBeenCalledWith('jacket')
    expect(
      await screen.findByRole('heading', { name: 'Results for "jacket"' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Lightweight Jacket/ }),
    ).toHaveAttribute('href', '/products/8')
  })

  it('shows a clear no-results state', async () => {
    const user = userEvent.setup()
    vi.spyOn(productApi, 'searchProducts').mockResolvedValue([])

    renderSearchPage()

    await user.type(
      screen.getByRole('searchbox', { name: 'Search products' }),
      'unmatched item',
    )
    await user.click(screen.getByRole('button', { name: 'Search' }))

    expect(
      await screen.findByText(
        'No products found for "unmatched item". Try another search.',
      ),
    ).toBeInTheDocument()
  })

  it('shows loading while the request is pending', async () => {
    const user = userEvent.setup()
    const searchProducts = vi
      .spyOn(productApi, 'searchProducts')
      .mockReturnValue(new Promise(() => {}))

    renderSearchPage()

    await user.type(
      screen.getByRole('searchbox', { name: 'Search products' }),
      'jacket',
    )
    await user.click(screen.getByRole('button', { name: 'Search' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Searching the catalogue...',
    )
    expect(searchProducts).toHaveBeenCalledWith('jacket')
    expect(screen.getByRole('button', { name: 'Searching...' })).toBeDisabled()
  })

  it('keeps the latest results when search responses finish out of order', async () => {
    const user = userEvent.setup()
    const earlierSearch = deferred<Product[]>()
    const laterSearch = deferred<Product[]>()
    const laterProduct = {
      ...products[0],
      id: 9,
      title: 'Travel Camera',
    }
    const searchProducts = vi
      .spyOn(productApi, 'searchProducts')
      .mockReturnValueOnce(earlierSearch.promise)
      .mockReturnValueOnce(laterSearch.promise)

    renderSearchPage()

    const input = screen.getByRole('searchbox', { name: 'Search products' })
    await user.type(input, 'shirt')
    await user.click(screen.getByRole('button', { name: 'Search' }))

    await user.clear(input)
    await user.type(input, 'camera')
    await user.click(screen.getByRole('button', { name: 'Search' }))

    await act(async () => {
      laterSearch.resolve([laterProduct])
    })
    expect(
      await screen.findByRole('heading', { name: 'Results for "camera"' }),
    ).toBeInTheDocument()

    await act(async () => {
      earlierSearch.resolve(products)
    })

    expect(screen.getByText('Travel Camera')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Results for "shirt"' }),
    ).not.toBeInTheDocument()
    expect(searchProducts).toHaveBeenNthCalledWith(1, 'shirt')
    expect(searchProducts).toHaveBeenNthCalledWith(2, 'camera')
  })

  it('surfaces backend errors', async () => {
    const user = userEvent.setup()
    vi.spyOn(productApi, 'searchProducts').mockRejectedValue(
      new Error('Search service is unavailable'),
    )

    renderSearchPage()

    await user.type(
      screen.getByRole('searchbox', { name: 'Search products' }),
      'jacket',
    )
    await user.click(screen.getByRole('button', { name: 'Search' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Search service is unavailable',
    )
  })
})
