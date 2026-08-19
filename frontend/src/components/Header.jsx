import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Header() {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { itemCount, setIsOpen } = useCart()
  const isAdmin = user?.role === 'ADMIN'

  function onSearch(e) {
    e.preventDefault()
    navigate(q.trim() ? `/?q=${encodeURIComponent(q.trim())}` : '/')
  }

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="brand">
          <span className="bolt">⚡</span> Zoop
        </Link>

        <div className="eta-pill">
          <span className="dot" /> Delivery in 10 minutes
        </div>

        <form className="search-box" onSubmit={onSearch}>
          <span>🔍</span>
          <input
            placeholder="Search for atta, milk, chips..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </form>

        <div className="header-actions">
          {user ? (
            <>
              {isAdmin
                ? <Link to="/admin" className="text-btn">Admin console</Link>
                : <><Link to="/orders" className="text-btn">Orders</Link><Link to="/support" className="text-btn">Support</Link></>}
              <button className="text-btn" onClick={() => { logout(); navigate('/') }}>Logout</button>
            </>
          ) : (
            <Link to="/login" className="text-btn">Login</Link>
          )}
          {!isAdmin && (
            <button className="icon-btn" onClick={() => setIsOpen(true)} aria-label="Cart">
              🛒
              {itemCount > 0 && <span className="badge-count">{itemCount}</span>}
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
