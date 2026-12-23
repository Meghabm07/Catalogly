import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'

export function Header() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const searchTerm = query.trim()

    if (searchTerm) {
      navigate(`/search?q=${encodeURIComponent(searchTerm)}`)
    }
  }

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="brand" to="/">
          <span aria-hidden="true" className="brand__mark">
            <svg fill="none" viewBox="0 0 32 32">
              <path
                d="M7 11h18l-1.6 15H8.6L7 11Z"
                stroke="currentColor"
                strokeLinejoin="round"
                strokeWidth="2"
              />
              <path
                d="M11 12V9a5 5 0 0 1 10 0v3"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>
          </span>
          <span>Catalogly</span>
        </Link>
        <nav aria-label="Main navigation" className="main-navigation">
          <NavLink end to="/">
            Home
          </NavLink>
          <NavLink to="/categories">Categories</NavLink>
        </nav>
        <form className="header-search" onSubmit={handleSearch} role="search">
          <label className="visually-hidden" htmlFor="header-search">
            Search the catalogue
          </label>
          <input
            autoComplete="off"
            id="header-search"
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="Search products..."
            type="search"
            value={query}
          />
          <button
            aria-label="Search catalogue"
            className="button button--accent"
            type="submit"
          >
            <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
              <circle
                cx="10.8"
                cy="10.8"
                r="6.8"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="m16 16 5 5"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>
          </button>
        </form>
      </div>
    </header>
  )
}
