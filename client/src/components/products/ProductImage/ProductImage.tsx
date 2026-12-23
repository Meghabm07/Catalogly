import { useState } from 'react'

interface ProductImageProps {
  src: string
  alt: string
  className?: string
  loading?: 'eager' | 'lazy'
}

const placeholderImage = '/product-placeholder.svg'

export function ProductImage({
  src,
  alt,
  className,
  loading = 'lazy',
}: ProductImageProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null)

  return (
    <img
      alt={alt}
      className={className}
      loading={loading}
      onError={() => setFailedSource(src)}
      src={failedSource === src ? placeholderImage : src}
    />
  )
}
