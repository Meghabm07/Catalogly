import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { Product } from '../../../services/api/productApi'
import { productApi } from '../../../services/api/productApi'
import { Pagination } from '../../../components/common/Pagination/Pagination'
import { ProductGridSkeleton } from '../../../components/common/Skeletons/Skeletons'
import { ProductTile } from '../../../components/products/ProductTile/ProductTile'
import './CategoryPage.scss'

const productsPerPage = 8

const productSortOptions = [
  { value: 'top-rated', label: 'Default (Top Rated)' },
  { value: 'price-ascending', label: 'Price: Low to High' },
  { value: 'price-descending', label: 'Price: High to Low' },
  { value: 'rating-descending', label: 'Rating: High to Low' },
] as const

type ProductSortOption = (typeof productSortOptions)[number]['value']

type CategoryPageState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'invalid'; category: string }
  | { status: 'empty'; category: string }
  | { status: 'success'; category: string; products: Product[] }

function sortProducts(
  products: Product[],
  sortOption: ProductSortOption,
): Product[] {
  const sortedProducts = [...products]

  switch (sortOption) {
    case 'top-rated':
      return sortedProducts
    case 'price-ascending':
      return sortedProducts.sort((left, right) => left.price - right.price)
    case 'price-descending':
      return sortedProducts.sort((left, right) => right.price - left.price)
    case 'rating-descending':
      return sortedProducts.sort(
        (left, right) =>
          right.rating.rate - left.rating.rate ||
          right.rating.count - left.rating.count,
      )
  }
}

export function CategoryPage() {
  const { category } = useParams()
  const [requestResult, setRequestResult] = useState<{
    category: string | undefined
    state: CategoryPageState
  }>({ category: undefined, state: { status: 'loading' } })
  const [pagination, setPagination] = useState<{
    category: string | undefined
    page: number
  }>({ category: undefined, page: 1 })
  const [sortSelection, setSortSelection] = useState<{
    category: string | undefined
    option: ProductSortOption
  }>({ category: undefined, option: 'top-rated' })
  const page = pagination.category === category ? pagination.page : 1
  const sortOption =
    sortSelection.category === category ? sortSelection.option : 'top-rated'

  useEffect(() => {
    let isActive = true
    const updateState = (state: CategoryPageState) => {
      if (isActive) {
        setRequestResult({ category, state })
      }
    }

    async function loadCategory() {
      if (!category?.trim()) {
        updateState({ status: 'invalid', category: '' })
        return
      }

      try {
        const categories = await productApi.getCategories()
        const matchedCategory = categories.find(
          (availableCategory) =>
            availableCategory.toLowerCase() === category.toLowerCase(),
        )

        if (!matchedCategory) {
          updateState({ status: 'invalid', category })
          return
        }

        const products = await productApi.getCategoryProducts(matchedCategory)
        if (products.length === 0) {
          updateState({ status: 'empty', category: matchedCategory })
          return
        }

        updateState({
          status: 'success',
          category: matchedCategory,
          products,
        })
      } catch (error: unknown) {
        updateState({
          status: 'error',
          message:
            error instanceof Error ? error.message : 'The request failed.',
        })
      }
    }

    void loadCategory()

    return () => {
      isActive = false
    }
  }, [category])

  const state =
    requestResult.category === category
      ? requestResult.state
      : { status: 'loading' as const }

  if (state.status === 'loading') {
    return <ProductGridSkeleton count={5} label="Loading category..." />
  }

  if (state.status === 'error') {
    return <p role="alert">{state.message}</p>
  }

  if (state.status === 'invalid') {
    return (
      <section className="category-not-found">
        <p className="category-not-found__eyebrow">Collection not found</p>
        <h1>We couldn't find that category</h1>
        <p>
          {state.category
            ? `"${state.category}" isn't an available collection.`
            : 'Choose a category from the catalogue.'}
        </p>
        <Link className="button button--primary" to="/categories">
          Browse all categories
        </Link>
      </section>
    )
  }

  const sortedProducts =
    state.status === 'success' ? sortProducts(state.products, sortOption) : []
  const pageCount = Math.ceil(sortedProducts.length / productsPerPage) || 1
  const productsForPage = sortedProducts.slice(
    (page - 1) * productsPerPage,
    page * productsPerPage,
  )
  const hasTopRatedGroups =
    sortOption === 'top-rated' || sortOption === 'rating-descending'
  const featuredProducts =
    hasTopRatedGroups && page === 1 ? productsForPage.slice(0, 5) : []
  const remainingProducts =
    hasTopRatedGroups && page === 1 ? productsForPage.slice(5) : productsForPage

  return (
    <div className="category-page">
      <header className="category-hero">
        <Link className="category-hero__back" to="/categories">
          <span aria-hidden="true">&lt;</span> All categories
        </Link>
        <p className="category-hero__eyebrow">Curated collection</p>
        <h1>
          {state.category.charAt(0).toUpperCase() + state.category.slice(1)}
        </h1>
        <p>Discover our top-rated picks and more from this collection.</p>
      </header>

      <div className="category-sort">
        <label htmlFor="category-sort">Sort products</label>
        <select
          id="category-sort"
          onChange={(event) => {
            const selectedOption = productSortOptions.find(
              (option) => option.value === event.currentTarget.value,
            )?.value
            if (selectedOption === undefined) {
              throw new Error('Unsupported product sort option')
            }

            setSortSelection({ category, option: selectedOption })
            setPagination({ category, page: 1 })
          }}
          value={sortOption}
        >
          {productSortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {state.status === 'empty' ? (
        <p className="category-empty" role="status">
          No products are currently available in {state.category}.
        </p>
      ) : (
        <div className="category-product-groups">
          {featuredProducts.length > 0 && (
            <section
              aria-labelledby="top-rated-heading"
              className="category-product-group"
            >
              <div className="category-product-group__heading">
                <div>
                  <p className="category-product-group__eyebrow">
                    Customer favourites
                  </p>
                  <h2 id="top-rated-heading">Top rated</h2>
                </div>
                <span className="category-product-group__badge">
                  Top {featuredProducts.length}
                </span>
              </div>
              <ul className="category-product-grid">
                {featuredProducts.map((product) => (
                  <li key={product.id}>
                    <ProductTile product={product} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {remainingProducts.length > 0 && (
            <section
              aria-labelledby="more-products-heading"
              className="category-product-group"
            >
              <div className="category-product-group__heading">
                <div>
                  {hasTopRatedGroups && (
                    <p className="category-product-group__eyebrow">
                      More to discover
                    </p>
                  )}
                  <h2 id="more-products-heading">
                    {hasTopRatedGroups
                      ? `More in ${state.category}`
                      : `Products in ${state.category}`}
                  </h2>
                </div>
              </div>
              <ul className="category-product-grid">
                {remainingProducts.map((product) => (
                  <li key={product.id}>
                    <ProductTile product={product} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          <Pagination
            onPageChange={(nextPage) =>
              setPagination({ category, page: nextPage })
            }
            page={page}
            pageCount={pageCount}
          />
        </div>
      )}
    </div>
  )
}
