import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: '📊', end: true },
  { to: '/admin/orders', label: 'Orders', icon: '📦' },
  { to: '/admin/support', label: 'Support', icon: '🎧' },
  { to: '/admin/customers', label: 'Customers', icon: '👥' },
  { to: '/admin/products', label: 'Products', icon: '🛒' },
  { to: '/admin/categories', label: 'Categories', icon: '🏷️' },
  { to: '/admin/inventory', label: 'Inventory', icon: '📥' },
  { to: '/admin/dark-stores', label: 'Dark stores', icon: '🏬' },
]

export default function AdminSidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function onLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="admin-sidebar">
      <NavLink to="/admin" className="admin-brand">
        <span className="admin-bolt">⚡</span> Zoop Console
      </NavLink>

      <nav aria-label="Admin navigation">
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">{link.icon}</span> {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="admin-sidebar-footer">
        <div className="admin-user-label">{user?.email}</div>
        <NavLink to="/" className="admin-nav-link">🏪 View customer store</NavLink>
        <button className="admin-nav-link admin-logout" onClick={onLogout}>🚪 Log out</button>
      </div>
    </aside>
  )
}
