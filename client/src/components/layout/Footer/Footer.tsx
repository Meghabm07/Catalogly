import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <Link to="/">Catalogly</Link>
          <p>Discover something worth keeping.</p>
          <p>© {new Date().getFullYear()} Catalogly</p>
        </div>
        <nav aria-label="Footer navigation" className="site-footer__navigation">
          <Link to="/">Home</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/search">Search</Link>
        </nav>
      </div>
    </footer>
  )
}
