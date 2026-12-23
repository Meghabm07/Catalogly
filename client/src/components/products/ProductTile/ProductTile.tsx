import { Link } from 'react-router-dom'
import type { Product } from '../../../services/api/productApi'
import { ProductImage } from '../ProductImage/ProductImage'
import './ProductTile.scss'

interface ProductTileProps {
  product: Product
}

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

export function ProductTile({ product }: ProductTileProps) {
  return (
    <Link className="product-tile" to={`/products/${product.id}`}>
      <span className="product-tile__image-wrap">
        <ProductImage
          alt={product.title}
          className="product-tile__image"
          src={product.image}
        />
      </span>
      <span className="product-tile__details">
        <span className="product-tile__title">{product.title}</span>
        <span className="product-tile__rating">
          <span aria-hidden="true">★</span>
          <span>{product.rating.rate.toFixed(1)}</span>
          <span className="product-tile__review-count">
            ({product.rating.count})
          </span>
        </span>
        <span className="product-tile__price">
          {priceFormatter.format(product.price)}
        </span>
        <span className="product-tile__action">View Details</span>
      </span>
    </Link>
  )
}
