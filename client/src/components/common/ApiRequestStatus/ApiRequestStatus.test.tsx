import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ApiRequestStatus } from './ApiRequestStatus'

describe('ApiRequestStatus', () => {
  it('renders shared loading, empty, and error states', () => {
    const renderState = (
      state: Parameters<typeof ApiRequestStatus>[0]['state'],
    ) =>
      render(
        <ApiRequestStatus state={state}>
          {(data) => <p>{JSON.stringify(data)}</p>}
        </ApiRequestStatus>,
      )

    const loading = renderState({ status: 'loading' })
    expect(screen.getByRole('status')).toHaveTextContent('Loading')
    loading.unmount()

    const empty = renderState({ status: 'empty' })
    expect(screen.getByRole('status')).toHaveTextContent('No results found')
    empty.unmount()

    renderState({ status: 'error', message: 'Unable to load products' })
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Unable to load products',
    )
  })

  it('renders successful data through its child renderer', () => {
    render(
      <ApiRequestStatus state={{ status: 'success', data: ['one', 'two'] }}>
        {(data) => <p>{data.join(', ')}</p>}
      </ApiRequestStatus>,
    )

    expect(screen.getByText('one, two')).toBeInTheDocument()
  })
})
