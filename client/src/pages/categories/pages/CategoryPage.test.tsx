import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import type { Product } from '../../../services/api/productApi'
import { productApi } from '../../../services/api/productApi'
import { CategoryPage } from './CategoryPage'

const products: Product[] = Array.from({ length: 7 }, (_, index) => ({
  id: index + 1,
  title: `Category product ${index + 1}`,
  description: `Description ${index + 1}`,
  price: (index + 1) * 10,
  image: `https://example.com/products/${index + 1}.jpg`,
  category: 'apparel',
  rating: { rate: 5 - index * 0.5, count: 20 + index },
}))

function renderCategoryPage(path = '/categories/Apparel') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<CategoryPage />} path="/categories/:category" />
      </Routes>
    </MemoryRouter>,
  )
}

describe('CategoryPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  it('shows loading while the category is being fetched', () => {
    vi.spyOn(productApi, 'getCategories').mockReturnValue(new Promise(() => {}))

    renderCategoryPage()

    expect(screen.getByRole('status')).toHaveTextContent('Loading category...')
  })

  it('shows the five highest-rated products separately from the remaining products', async () => {
    vi.spyOn(productApi, 'getCategories').mockResolvedValue(['Apparel'])
    vi.spyOn(productApi, 'getCategoryProducts').mockResolvedValue(products)

    renderCategoryPage()

    const topRated = await screen.findByRole('region', { name: 'Top rated' })
    const moreProducts = screen.getByRole('region', {
      name: 'More in Apparel',
    })

    expect(within(topRated).getAllByRole('link')).toHaveLength(5)
    expect(within(moreProducts).getAllByRole('link')).toHaveLength(2)
    expect(
      within(topRated).getByRole('link', { name: /Category product 1/ }),
    ).toHaveAttribute('href', '/products/1')
    expect(
      within(moreProducts).getByRole('link', { name: /Category product 7/ }),
    ).toHaveAttribute('href', '/products/7')
    expect(productApi.getCategoryProducts).toHaveBeenCalledWith('Apparel')
  })

  it('sorts products by price or rating as soon as the option changes', async () => {
    const user = userEvent.setup()
    const unsortedProducts = [
      products[3],
      products[0],
      products[2],
      products[1],
      products[6],
      products[4],
      products[5],
    ]
    vi.spyOn(productApi, 'getCategories').mockResolvedValue(['Apparel'])
    vi.spyOn(productApi, 'getCategoryProducts').mockResolvedValue(
      unsortedProducts,
    )

    renderCategoryPage()

    await screen.findByRole('region', { name: 'Top rated' })
    const sortSelect = screen.getByLabelText('Sort products')
    expect(sortSelect).toHaveValue('top-rated')
    expect(
      screen.getAllByRole('option').map((option) => option.textContent),
    ).toEqual([
      'Default (Top Rated)',
      'Price: Low to High',
      'Price: High to Low',
      'Rating: High to Low',
    ])

    await user.selectOptions(sortSelect, 'price-ascending')
    let productsRegion = screen.getByRole('region', {
      name: 'Products in Apparel',
    })
    expect(within(productsRegion).getAllByRole('link')[0]).toHaveAttribute(
      'href',
      '/products/1',
    )

    await user.selectOptions(sortSelect, 'price-descending')
    productsRegion = screen.getByRole('region', {
      name: 'Products in Apparel',
    })
    expect(within(productsRegion).getAllByRole('link')[0]).toHaveAttribute(
      'href',
      '/products/7',
    )

    await user.selectOptions(sortSelect, 'rating-descending')
    const topRated = screen.getByRole('region', { name: 'Top rated' })
    expect(within(topRated).getAllByRole('link')[0]).toHaveAttribute(
      'href',
      '/products/1',
    )
    expect(within(topRated).getAllByRole('link')[4]).toHaveAttribute(
      'href',
      '/products/5',
    )
    expect(productApi.getCategoryProducts).toHaveBeenCalledOnce()
  })

  it('paginates category products without repeating the top-rated group', async () => {
    const user = userEvent.setup()
    const manyProducts: Product[] = Array.from({ length: 10 }, (_, index) => ({
      ...products[0],
      id: index + 1,
      title: `Category product ${index + 1}`,
      price: (index + 1) * 10,
    }))
    vi.spyOn(productApi, 'getCategories').mockResolvedValue(['Apparel'])
    vi.spyOn(productApi, 'getCategoryProducts').mockResolvedValue(manyProducts)

    renderCategoryPage()

    const moreProducts = await screen.findByRole('region', {
      name: 'More in Apparel',
    })
    expect(within(moreProducts).getAllByRole('link')).toHaveLength(3)
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Next page' }))

    expect(
      screen.queryByRole('region', { name: 'Top rated' }),
    ).not.toBeInTheDocument()
    expect(
      within(
        screen.getByRole('region', { name: 'More in Apparel' }),
      ).getAllByRole('link'),
    ).toHaveLength(2)
    expect(
      screen.getByRole('link', { name: /Category product 9/ }),
    ).toHaveAttribute('href', '/products/9')
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument()
  })

  it('resets pagination to the first page when the sort order changes', async () => {
    const user = userEvent.setup()
    const manyProducts: Product[] = Array.from({ length: 10 }, (_, index) => ({
      ...products[0],
      id: index + 1,
      title: `Category product ${index + 1}`,
      price: (index + 1) * 10,
    }))
    vi.spyOn(productApi, 'getCategories').mockResolvedValue(['Apparel'])
    vi.spyOn(productApi, 'getCategoryProducts').mockResolvedValue(manyProducts)

    renderCategoryPage()

    await screen.findByText('Page 1 of 2')
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument()

    await user.selectOptions(
      screen.getByLabelText('Sort products'),
      'price-descending',
    )

    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()
    const productsRegion = screen.getByRole('region', {
      name: 'Products in Apparel',
    })
    expect(
      within(productsRegion).getByRole('link', {
        name: /Category product 10/,
      }),
    ).toHaveAttribute('href', '/products/10')
    expect(
      within(productsRegion).queryByRole('link', {
        name: /Category product 2/,
      }),
    ).not.toBeInTheDocument()
  })

  it('shows an invalid-category state without requesting category products', async () => {
    vi.spyOn(productApi, 'getCategories').mockResolvedValue(['Apparel'])
    const getCategoryProducts = vi
      .spyOn(productApi, 'getCategoryProducts')
      .mockResolvedValue(products)

    renderCategoryPage('/categories/Unknown')

    expect(
      await screen.findByRole('heading', {
        name: "We couldn't find that category",
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Browse all categories' }),
    ).toHaveAttribute('href', '/categories')
    expect(getCategoryProducts).not.toHaveBeenCalled()
  })

  it('shows an empty state for a valid category without products', async () => {
    vi.spyOn(productApi, 'getCategories').mockResolvedValue(['Apparel'])
    vi.spyOn(productApi, 'getCategoryProducts').mockResolvedValue([])

    renderCategoryPage()

    expect(
      await screen.findByText(
        'No products are currently available in Apparel.',
      ),
    ).toBeInTheDocument()
  })

  it('shows errors from the category API', async () => {
    vi.spyOn(productApi, 'getCategories').mockRejectedValue(
      new Error('Catalogue API is unavailable'),
    )

    renderCategoryPage()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Catalogue API is unavailable',
    )
  })
})
