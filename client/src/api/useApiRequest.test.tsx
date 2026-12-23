import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useApiRequest } from './useApiRequest'

describe('useApiRequest', () => {
  it('renders loading, then the empty state for an empty response', async () => {
    let resolveRequest!: (data: string[]) => void
    const request = vi.fn(
      () =>
        new Promise<string[]>((resolve) => {
          resolveRequest = resolve
        }),
    )
    const { result } = renderHook(() => useApiRequest(request))

    expect(result.current).toEqual({ status: 'loading' })
    await waitFor(() => expect(request).toHaveBeenCalledOnce())

    await act(async () => {
      resolveRequest([])
    })

    expect(result.current).toEqual({ status: 'empty' })
  })

  it('keeps request failures visible', async () => {
    const request = vi.fn().mockRejectedValue(new Error('API is unavailable'))
    const { result } = renderHook(() => useApiRequest(request))

    await waitFor(() => {
      expect(result.current).toEqual({
        status: 'error',
        message: 'API is unavailable',
      })
    })
  })
})
