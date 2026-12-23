import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Product } from '../../../services/api/productApi'
import { productApi } from '../../../services/api/productApi'
import { ProductTile } from '../../../components/products/ProductTile/ProductTile'
import './SearchPage.scss'

type SearchState =
  | { status: 'idle' }
  | { status: 'validation-error' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'empty'; query: string }
  | { status: 'success'; query: string; products: Product[] }

export function SearchPage() {
  const [query, setQuery] = useState('')
  const [searchState, setSearchState] = useState<SearchState>({
    status: 'idle',
  })
  const latestSearchRequest = useRef(0)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const requestId = ++latestSearchRequest.current
    const searchTerm = query.trim()

    if (!searchTerm) {
      setSearchState({ status: 'validation-error' })
      return
    }

    setSearchState({ status: 'loading' })

    try {
      const products = await productApi.searchProducts(searchTerm)
      if (requestId !== latestSearchRequest.current) {
        return
      }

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
        message:
          error instanceof Error ? error.message : 'The search request failed.',
      })
    }
  }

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
                setQuery(event.currentTarget.value)
                setSearchState({ status: 'idle' })
              }}
              placeholder='Try "jacket" or "electronics"'
              type="search"
              value={query}
            />
            <button
              className="button button--primary"
              disabled={searchState.status === 'loading'}
              type="submit"
            >
              {searchState.status === 'loading' ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>
      </header>

      {searchState.status === 'idle' && (
        <p className="search-message">Type a term and search the catalogue.</p>
      )}
      {searchState.status === 'validation-error' && (
        <p className="search-message search-message--error" role="alert">
          Enter a search term to find products.
        </p>
      )}
      {searchState.status === 'loading' && (
        <p className="search-message" role="status">
          Searching the catalogue...
        </p>
      )}
      {searchState.status === 'error' && (
        <p className="search-message search-message--error" role="alert">
          {searchState.message}
        </p>
      )}
      {searchState.status === 'empty' && (
        <p className="search-message" role="status">
          No products found for "{searchState.query}". Try another search.
        </p>
      )}
      {searchState.status === 'success' && (
        <section
          aria-labelledby="search-results-heading"
          className="search-results"
        >
          <div className="search-results__heading">
            <div>
              <p className="search-results__eyebrow">Search results</p>
              <h2 id="search-results-heading">
                Results for "{searchState.query}"
              </h2>
            </div>
            <p className="search-results__count">
              {searchState.products.length}{' '}
              {searchState.products.length === 1 ? 'product' : 'products'}
            </p>
          </div>
          <ul className="search-results__grid">
            {searchState.products.map((product) => (
              <li key={product.id}>
                <ProductTile product={product} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
