import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { productApi } from '../../../services/api/productApi'
import './CategoriesPage.scss'

type CategoriesState =
  | { status: 'loading' | 'empty' }
  | { status: 'success'; items: string[] }
  | { status: 'error'; message: string }

function formatCategoryName(category: string) {
  return category.charAt(0).toUpperCase() + category.slice(1)
}

export function CategoriesPage() {
  const [categories, setCategories] = useState<CategoriesState>({
    status: 'loading',
  })

  useEffect(() => {
    let isActive = true

    productApi
      .getCategories()
      .then((items) => {
        if (isActive) {
          setCategories(
            items.length ? { status: 'success', items } : { status: 'empty' },
          )
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          setCategories({
            status: 'error',
            message:
              error instanceof Error ? error.message : 'The request failed.',
          })
        }
      })

    return () => {
      isActive = false
    }
  }, [])

  return (
    <div className="categories-page">
      <header className="categories-hero">
        <p className="categories-hero__eyebrow">Explore the catalogue</p>
        <h1>Shop by category</h1>
        <p>Find the right fit from our curated collections.</p>
      </header>

      <section aria-labelledby="category-list-heading">
        <div className="category-section-heading">
          <div>
            <p className="category-section-heading__eyebrow">
              A collection for every day
            </p>
            <h2 id="category-list-heading">Browse collections</h2>
          </div>
        </div>
        {categories.status === 'loading' && (
          <div
            aria-label="Loading categories..."
            className="category-grid-skeleton"
            role="status"
          >
            <span className="visually-hidden">Loading categories...</span>
            <div aria-hidden="true" className="category-grid-skeleton__grid">
              {Array.from({ length: 4 }, (_, index) => (
                <span className="category-grid-skeleton__card" key={index} />
              ))}
            </div>
          </div>
        )}
        {categories.status === 'empty' && (
          <p role="status">No categories are available right now.</p>
        )}
        {categories.status === 'error' && (
          <p role="alert">{categories.message}</p>
        )}
        {categories.status === 'success' && (
          <ul className="category-grid">
            {categories.items.map((category, index) => (
              <li key={category}>
                <Link
                  className="category-card"
                  to={`/categories/${encodeURIComponent(category)}`}
                >
                  <span
                    aria-hidden="true"
                    className={`category-card__mark category-card__mark--${(index % 4) + 1}`}
                  >
                    {category.charAt(0).toUpperCase()}
                  </span>
                  <span className="category-card__content">
                    <span className="category-card__name">
                      {formatCategoryName(category)}
                    </span>
                    <span className="category-card__action">
                      Explore collection
                    </span>
                  </span>
                  <span aria-hidden="true" className="category-card__arrow">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
