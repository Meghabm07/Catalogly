import './Skeletons.scss'

interface ProductGridSkeletonProps {
  label: string
  count?: number
}

interface ProductDetailsSkeletonProps {
  label: string
}

export function ProductGridSkeleton({
  label,
  count = 5,
}: ProductGridSkeletonProps) {
  return (
    <div aria-label={label} className="product-grid-skeleton" role="status">
      <span className="visually-hidden">{label}</span>
      <div aria-hidden="true" className="product-grid-skeleton__grid">
        {Array.from({ length: count }, (_, index) => (
          <div className="product-tile-skeleton" key={index}>
            <span className="product-tile-skeleton__image" />
            <span className="product-tile-skeleton__line" />
            <span className="product-tile-skeleton__line product-tile-skeleton__line--short" />
            <span className="product-tile-skeleton__action" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function ProductDetailsSkeleton({ label }: ProductDetailsSkeletonProps) {
  return (
    <div aria-label={label} className="product-details-skeleton" role="status">
      <span className="visually-hidden">{label}</span>
      <span aria-hidden="true" className="product-details-skeleton__image" />
      <div aria-hidden="true" className="product-details-skeleton__content">
        <span className="skeleton-line skeleton-line--short" />
        <span className="skeleton-line skeleton-line--title" />
        <span className="skeleton-line skeleton-line--medium" />
        <span className="skeleton-line" />
        <span className="skeleton-line" />
        <span className="skeleton-line skeleton-line--medium" />
        <span className="skeleton-line skeleton-line--button" />
      </div>
    </div>
  )
}
