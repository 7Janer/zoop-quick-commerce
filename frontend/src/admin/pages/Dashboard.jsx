import { useEffect, useState } from 'react'
import client from '../../api/client'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    client.get('/admin/dashboard/stats').then(({ data }) => setStats(data))
  }, [])

  if (!stats) return <p className="muted">Loading dashboard…</p>

  return (
    <div>
      <div className="page-header"><h2>Dashboard</h2></div>

      <div className="stat-grid">
        <Link to="/admin/orders" className="stat-card stat-card-link">
          <div className="stat-label">Total orders</div>
          <div className="stat-value">{stats.totalOrders}</div>
        </Link>
        <Link to="/admin/orders" className="stat-card stat-card-link">
          <div className="stat-label">Orders today</div>
          <div className="stat-value">{stats.ordersToday}</div>
        </Link>
        <Link to="/admin/orders" className="stat-card stat-card-link">
          <div className="stat-label">Total revenue</div>
          <div className="stat-value">₹{Number(stats.totalRevenue).toLocaleString()}</div>
        </Link>
        <Link to="/admin/products" className="stat-card stat-card-link">
          <div className="stat-label">Products</div>
          <div className="stat-value">{stats.totalProducts}</div>
        </Link>
        <Link to="/admin/customers" className="stat-card stat-card-link">
          <div className="stat-label">Customers</div>
          <div className="stat-value">{stats.totalCustomers}</div>
        </Link>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 14 }}>Low stock items</h3>
        {stats.lowStockItems.length === 0 ? (
          <p className="muted">Everything is well stocked. 🎉</p>
        ) : (
          <table>
            <thead>
              <tr><th>Product</th><th>Dark store</th><th>Quantity</th><th>Threshold</th></tr>
            </thead>
            <tbody>
              {stats.lowStockItems.map((i) => (
                <tr key={i.id}>
                  <td>{i.productName}</td>
                  <td>{i.darkStoreName}</td>
                  <td><span className="pill pill-low">{i.quantity} left</span></td>
                  <td>{i.lowStockThreshold}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
