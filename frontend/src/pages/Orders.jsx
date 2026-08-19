import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import client from '../api/client'

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    client.get('/orders').then(({ data }) => setOrders(data)).finally(() => setLoading(false))
  }, [])

  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 40, maxWidth: 720 }}>
      <h2 style={{ marginBottom: 18 }}>Your orders</h2>

      {loading ? (
        <p className="muted">Loading…</p>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <div className="emoji">📦</div>
          <div>No orders yet. Time to fill that cart!</div>
        </div>
      ) : (
        orders.map((o) => (
          <Link to={`/orders/${o.id}`} key={o.id} className="order-card" style={{ display: 'block' }}>
            <div className="row-between">
              <strong>Order #{o.id}</strong>
              <span className={`status-pill status-${o.status}`}>{o.status.replaceAll('_', ' ')}</span>
            </div>
            <p className="muted" style={{ fontSize: 13, margin: '8px 0' }}>
              {o.items.length} item{o.items.length > 1 ? 's' : ''} · ₹{o.grandTotal}
            </p>
            {o.status !== 'DELIVERED' && o.status !== 'CANCELLED' && (
              <p style={{ fontSize: 12.5, color: 'var(--primary)', marginBottom: 6 }}>
                ⚡ Estimated in {o.estimatedMinutes} min · {o.darkStoreName}
              </p>
            )}
            <p className="muted" style={{ fontSize: 12.5 }}>
              {new Date(o.placedAt).toLocaleString()}
            </p>
          </Link>
        ))
      )}
    </div>
  )
}
