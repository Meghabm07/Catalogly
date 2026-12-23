import { Link, NavLink } from 'react-router-dom'

export function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="brand" to="/">
          Product Catalogue
        </Link>
        <nav aria-label="Main navigation" className="main-navigation">
          <NavLink end to="/">
            Home
          </NavLink>
          <NavLink to="/categories">Categories</NavLink>
          <NavLink to="/search">Search</NavLink>
        </nav>
      </div>
    </header>
  )
}
