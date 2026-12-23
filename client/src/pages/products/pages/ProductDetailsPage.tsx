import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { Product } from '../../../services/api/productApi'
import { ApiError } from '../../../services/api/apiClient'
import { productApi } from '../../../services/api/productApi'
import { ProductDetailsSkeleton } from '../../../components/common/Skeletons/Skeletons'
import { ProductImage } from '../../../components/products/ProductImage/ProductImage'
import './ProductDetailsPage.scss'

type ProductDetailsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; product: Product }

export function ProductDetailsPage() {
  const { id } = useParams()
  const productId = Number(id)
  const isValidId =
    id !== undefined &&
    /^\d+$/.test(id) &&
    Number.isSafeInteger(productId) &&
    productId > 0
  const [requestResult, setRequestResult] = useState<{
    id: string | undefined
    state: ProductDetailsState
  }>({ id: undefined, state: { status: 'loading' } })

  useEffect(() => {
    if (!isValidId || id === undefined) {
      return
    }

    let isActive = true

    productApi
      .getProduct(productId)
      .then((product) => {
        if (isActive) {
          setRequestResult({
            id,
            state: { status: 'success', product },
          })
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          const message =
            error instanceof ApiError && error.status === 404
              ? 'This product could not be found.'
              : error instanceof Error
                ? error.message
                : 'The product request failed.'
          setRequestResult({
            id,
            state: { status: 'error', message },
          })
        }
      })

    return () => {
      isActive = false
    }
  }, [id, isValidId, productId])

  if (!isValidId) {
    return (
      <section className="product-details-error">
        <p className="product-details-error__eyebrow">Product unavailable</p>
        <h1>We couldn't find that product</h1>
        <p>The product link is invalid or no longer available.</p>
        <Link className="button button--primary" to="/">
          Back to catalogue
        </Link>
      </section>
    )
  }

  const state =
    requestResult.id === id
      ? requestResult.state
      : { status: 'loading' as const }

  if (state.status === 'loading') {
    return <ProductDetailsSkeleton label="Loading product details..." />
  }

  if (state.status === 'error') {
    return (
      <section className="product-details-error">
        <p className="product-details-error__eyebrow">Product unavailable</p>
        <h1>We couldn't load this product</h1>
        <p role="alert">{state.message}</p>
        <Link className="button button--secondary" to="/">
          Back to catalogue
        </Link>
      </section>
    )
  }

  const { product } = state
  const categoryName =
    product.category.charAt(0).toUpperCase() + product.category.slice(1)

  return (
    <div className="product-details-page">
      <nav aria-label="Breadcrumb" className="product-breadcrumb">
        <Link to="/">Catalogue</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/categories/${encodeURIComponent(product.category)}`}>
          {categoryName}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.title}</span>
      </nav>

      <article className="product-details">
        <div className="product-details__image-panel">
          <ProductImage
            alt={product.title}
            className="product-details__image"
            loading="eager"
            src={product.image}
          />
        </div>
        <div className="product-details__content">
          <p className="product-details__eyebrow">{categoryName}</p>
          <h1>{product.title}</h1>
          <div
            aria-label={`Rated ${product.rating.rate} out of 5 from ${product.rating.count} reviews`}
            className="product-details__rating"
            role="img"
          >
            <span>{product.rating.rate.toFixed(1)} / 5</span>
            <span>{product.rating.count} reviews</span>
          </div>
          <p className="product-details__price">
            {new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
            }).format(product.price)}
          </p>
          <p className="product-details__description">{product.description}</p>
          <Link
            className="button button--primary product-details__enquiry"
            to={`/products/${product.id}/enquire`}
          >
            Enquire about this product
          </Link>
        </div>
      </article>
    </div>
  )
}
