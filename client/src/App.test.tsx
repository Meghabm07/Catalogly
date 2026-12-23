import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRouter } from './router'

describe('application shell', () => {
  it('renders the home page and navigates to categories', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <AppRouter />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { name: 'Welcome to the catalogue' }),
    ).toBeInTheDocument()

    await user.click(
      within(
        screen.getByRole('navigation', { name: 'Main navigation' }),
      ).getByRole('link', { name: 'Categories' }),
    )

    expect(
      screen.getByRole('heading', { name: 'Shop by category' }),
    ).toBeInTheDocument()
  })
})
