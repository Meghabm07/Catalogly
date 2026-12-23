import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { productApi } from '../../../services/api/productApi'
import { CategoriesPage } from './CategoriesPage'

describe('CategoriesPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  it('shows loading while categories are being fetched', () => {
    vi.spyOn(productApi, 'getCategories').mockReturnValue(new Promise(() => {}))

    render(
      <MemoryRouter>
        <CategoriesPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading categories...',
    )
  })

  it('loads categories and links each collection to its products', async () => {
    vi.spyOn(productApi, 'getCategories').mockResolvedValue([
      'Apparel',
      'Electronics',
    ])

    render(
      <MemoryRouter>
        <CategoriesPage />
      </MemoryRouter>,
    )

    expect(
      await screen.findByRole('link', { name: /Apparel/ }),
    ).toHaveAttribute('href', '/categories/Apparel')
    expect(screen.getByRole('link', { name: /Electronics/ })).toHaveAttribute(
      'href',
      '/categories/Electronics',
    )
  })

  it('handles an empty category list', async () => {
    vi.spyOn(productApi, 'getCategories').mockResolvedValue([])

    render(
      <MemoryRouter>
        <CategoriesPage />
      </MemoryRouter>,
    )

    expect(
      await screen.findByText('No categories are available right now.'),
    ).toBeInTheDocument()
  })

  it('shows category API errors', async () => {
    vi.spyOn(productApi, 'getCategories').mockRejectedValue(
      new Error('Catalogue API is unavailable'),
    )

    render(
      <MemoryRouter>
        <CategoriesPage />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Catalogue API is unavailable',
    )
  })
})
