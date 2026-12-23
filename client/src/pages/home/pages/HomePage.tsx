import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Product } from '../../../services/api/productApi'
import { productApi } from '../../../services/api/productApi'
import { ProductTile } from '../../../components/products/ProductTile/ProductTile'
import './HomePage.scss'

type FeaturedProductsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'empty' }
  | { status: 'success'; products: Product[] }

export function HomePage() {
  const [featuredProducts, setFeaturedProducts] =
    useState<FeaturedProductsState>({ status: 'loading' })

  useEffect(() => {
    let isActive = true

    productApi
      .getFeaturedProducts()
      .then((products) => {
        if (isActive) {
          setFeaturedProducts(
            products.length
              ? { status: 'success', products }
              : { status: 'empty' },
          )
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          setFeaturedProducts({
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
    <div className="home-page">
      <section aria-labelledby="home-heading" className="home-intro">
        <p className="home-intro__eyebrow">Find something you'll love</p>
        <h1 id="home-heading">Welcome to the catalogue</h1>
        <p>Explore a handpicked selection of products from our catalogue.</p>
        <div className="home-intro__actions">
          <Link className="button button--primary" to="/categories">
            Browse categories
          </Link>
          <Link className="button button--secondary" to="/search">
            Search products
          </Link>
        </div>
      </section>

      <section aria-labelledby="featured-heading" className="featured-products">
        <div className="featured-products__header">
          <div>
            <p className="featured-products__eyebrow">Picked for you</p>
            <h2 id="featured-heading">Featured products</h2>
          </div>
          <p>Our latest favourites, all in one place.</p>
        </div>

        {featuredProducts.status === 'loading' && (
          <p role="status">Loading featured products...</p>
        )}
        {featuredProducts.status === 'error' && (
          <p role="alert">{featuredProducts.message}</p>
        )}
        {featuredProducts.status === 'empty' && (
          <p role="status">No featured products are available right now.</p>
        )}
        {featuredProducts.status === 'success' && (
          <>
            {featuredProducts.products.length < 5 && (
              <p className="featured-products__count" role="status">
                Showing {featuredProducts.products.length} of 5 featured
                products.
              </p>
            )}
            <ul className="featured-products__grid">
              {featuredProducts.products.map((product) => (
                <li key={product.id}>
                  <ProductTile product={product} />
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  )
}
