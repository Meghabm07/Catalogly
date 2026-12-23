import { useEffect, useState } from 'react'

export type ApiRequestState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'empty' }
  | { status: 'error'; message: string }

export function useApiRequest<T>(
  request: () => Promise<T>,
): ApiRequestState<T> {
  const [result, setResult] = useState<{
    request: () => Promise<T>
    state: ApiRequestState<T>
  }>()

  useEffect(() => {
    let active = true

    void Promise.resolve()
      .then(request)
      .then((data) => {
        if (!active) {
          return
        }

        const state =
          Array.isArray(data) && data.length === 0
            ? { status: 'empty' as const }
            : { status: 'success' as const, data }
        setResult({ request, state })
      })
      .catch((error: unknown) => {
        if (!active) {
          return
        }

        setResult({
          request,
          state: {
            status: 'error',
            message:
              error instanceof Error ? error.message : 'The request failed.',
          },
        })
      })

    return () => {
      active = false
    }
  }, [request])

  return result?.request === request ? result.state : { status: 'loading' }
}
