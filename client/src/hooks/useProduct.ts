import { useEffect, useState } from 'react'
import { ApiError } from '../services/api/apiClient'
import type { Product } from '../services/api/productApi'
import { productApi } from '../services/api/productApi'

type ProductState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; product: Product }

export function useProduct(id: string | undefined) {
  const productId = Number(id)
  const isValidId =
    id !== undefined &&
    /^\d+$/.test(id) &&
    Number.isSafeInteger(productId) &&
    productId > 0
  const [requestResult, setRequestResult] = useState<{
    id: string | undefined
    state: ProductState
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

  return {
    isValidId,
    productId,
    state:
      requestResult.id === id
        ? requestResult.state
        : ({ status: 'loading' } as const),
  }
}
