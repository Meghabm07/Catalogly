import type { ReactNode } from 'react'
import type { ApiRequestState } from '../../../api/useApiRequest'

interface ApiRequestStatusProps<T> {
  state: ApiRequestState<T>
  emptyMessage?: string
  children: (data: T) => ReactNode
}

export function ApiRequestStatus<T>({
  state,
  emptyMessage = 'No results found.',
  children,
}: ApiRequestStatusProps<T>) {
  if (state.status === 'loading') {
    return <p role="status">Loading...</p>
  }

  if (state.status === 'error') {
    return <p role="alert">{state.message}</p>
  }

  if (state.status === 'empty') {
    return <p role="status">{emptyMessage}</p>
  }

  return children(state.data)
}
