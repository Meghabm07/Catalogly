import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { Product } from '../../../services/api/productApi'
import { productApi } from '../../../services/api/productApi'
import { Pagination } from '../../../components/common/Pagination/Pagination'
import { ProductGridSkeleton } from '../../../components/common/Skeletons/Skeletons'
import { ProductTile } from '../../../components/products/ProductTile/ProductTile'
import './SearchPage.scss'

const productsPerPage = 8

type SearchState =
  | { status: 'idle' }
  | { status: 'validation-error' }
  | { status: 'loading' }
  | { status: 'error'; query: string; message: string }
  | { status: 'empty'; query: string }
  | { status: 'success'; query: string; products: Product[] }

export function SearchPage() {
  const [searchParams] = useSearchParams()
  const queryFromUrl = searchParams.get('q')?.trim() ?? ''
  const [queryState, setQueryState] = useState({
    urlQuery: queryFromUrl,
    value: queryFromUrl,
  })
  const query =
    queryState.urlQuery === queryFromUrl ? queryState.value : queryFromUrl
  const [searchState, setSearchState] = useState<SearchState>({
    status: 'idle',
  })
  const [page, setPage] = useState(1)
  const latestSearchRequest = useRef(0)

  const fetchSearchResults = useCallback(
    async (searchTerm: string, requestId: number) => {
      try {
        const products = await productApi.searchProducts(searchTerm)
        if (requestId !== latestSearchRequest.current) {
          return
        }

        setPage(1)
        setSearchState(
          products.length
            ? { status: 'success', query: searchTerm, products }
            : { status: 'empty', query: searchTerm },
        )
      } catch (error: unknown) {
        if (requestId !== latestSearchRequest.current) {
          return
        }

        setSearchState({
          status: 'error',
          query: searchTerm,
          message:
            error instanceof Error
              ? error.message
              : 'The search request failed.',
        })
      }
    },
    [],
  )

  const performSearch = useCallback(
    (searchTerm: string) => {
      const requestId = ++latestSearchRequest.current

      if (!searchTerm) {
        setSearchState({ status: 'validation-error' })
        return
      }

      setPage(1)
      setSearchState({ status: 'loading' })
      void fetchSearchResults(searchTerm, requestId)
    },
    [fetchSearchResults],
  )

  useEffect(() => {
    if (!queryFromUrl) {
      return
    }

    const requestId = ++latestSearchRequest.current
    void fetchSearchResults(queryFromUrl, requestId)
    return () => {
      if (latestSearchRequest.current === requestId) {
        latestSearchRequest.current += 1
      }
    }
  }, [fetchSearchResults, queryFromUrl])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    performSearch(query.trim())
  }

  const hasMatchingUrlResult =
    (searchState.status === 'success' ||
      searchState.status === 'empty' ||
      searchState.status === 'error') &&
    searchState.query === queryFromUrl
  const displaySearchState =
    queryFromUrl && query === queryFromUrl && !hasMatchingUrlResult
      ? { status: 'loading' as const }
      : searchState
  const pageCount =
    displaySearchState.status === 'success'
      ? Math.ceil(displaySearchState.products.length / productsPerPage)
      : 1
  const visibleProducts =
    displaySearchState.status === 'success'
      ? displaySearchState.products.slice(
          (page - 1) * productsPerPage,
          page * productsPerPage,
        )
      : []

  return (
    <div className="search-page">
      <header className="search-hero">
        <p className="search-hero__eyebrow">Find your next favourite</p>
        <h1>Search the catalogue</h1>
        <p>Search product names, descriptions, and categories.</p>

        <form className="search-form" onSubmit={handleSubmit} role="search">
          <label className="search-form__label" htmlFor="product-search">
            Search products
          </label>
          <div className="search-form__controls">
            <input
              autoComplete="off"
              id="product-search"
              onChange={(event) => {
                latestSearchRequest.current += 1
                setQueryState({
                  urlQuery: queryFromUrl,
                  value: event.currentTarget.value,
                })
                setSearchState({ status: 'idle' })
                setPage(1)
              }}
              placeholder='Try "jacket" or "electronics"'
              type="search"
              value={query}
            />
            <button
              className="button button--primary"
              disabled={displaySearchState.status === 'loading'}
              type="submit"
            >
              {displaySearchState.status === 'loading'
                ? 'Searching...'
                : 'Search'}
            </button>
          </div>
        </form>
      </header>

      {displaySearchState.status === 'idle' && (
        <p className="search-message">Type a term and search the catalogue.</p>
      )}
      {displaySearchState.status === 'validation-error' && (
        <p className="search-message search-message--error" role="alert">
          Enter a search term to find products.
        </p>
      )}
      {displaySearchState.status === 'loading' && (
        <ProductGridSkeleton count={5} label="Searching the catalogue..." />
      )}
      {displaySearchState.status === 'error' && (
        <p className="search-message search-message--error" role="alert">
          {displaySearchState.message}
        </p>
      )}
      {displaySearchState.status === 'empty' && (
        <p className="search-message" role="status">
          No products found for "{displaySearchState.query}". Try another
          search.
        </p>
      )}
      {displaySearchState.status === 'success' && (
        <section
          aria-labelledby="search-results-heading"
          className="search-results"
        >
          <div className="search-results__heading">
            <div>
              <p className="search-results__eyebrow">Search results</p>
              <h2 id="search-results-heading">
                Results for "{displaySearchState.query}"
              </h2>
            </div>
            <p className="search-results__count">
              {displaySearchState.products.length}{' '}
              {displaySearchState.products.length === 1
                ? 'product'
                : 'products'}
            </p>
          </div>
          <ul className="search-results__grid">
            {visibleProducts.map((product) => (
              <li key={product.id}>
                <ProductTile product={product} />
              </li>
            ))}
          </ul>
          <Pagination
            onPageChange={setPage}
            page={page}
            pageCount={pageCount}
          />
        </section>
      )}
    </div>
  )
}
