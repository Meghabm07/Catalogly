import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ProductImage } from './ProductImage'

describe('ProductImage', () => {
  it('uses the local placeholder when the product image fails to load', () => {
    render(
      <ProductImage
        alt="A product"
        src="https://example.test/missing-product.jpg"
      />,
    )

    const image = screen.getByRole('img', { name: 'A product' })
    fireEvent.error(image)

    expect(image).toHaveAttribute('src', '/product-placeholder.svg')
  })
})
