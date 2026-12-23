import { Link } from 'react-router-dom'
import type { Product } from '../../../services/api/productApi'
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
        <img
          alt={product.title}
          className="product-tile__image"
          loading="lazy"
          src={product.image}
        />
      </span>
      <span className="product-tile__details">
        <span className="product-tile__title">{product.title}</span>
        <span className="product-tile__price">
          {priceFormatter.format(product.price)}
        </span>
      </span>
    </Link>
  )
}
