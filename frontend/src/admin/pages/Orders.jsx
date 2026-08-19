import { useEffect, useState } from 'react'
import client from '../../api/client'

const NEXT = {
  PLACED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PACKED', 'CANCELLED'],
  PACKED: ['OUT_FOR_DELIVERY', 'CANCELLED'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: []
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  function load() {
    client.get('/admin/orders').then(({ data }) => setOrders(data)).finally(() => setLoading(false))
  }
  useEffect(load, [])

  async function updateStatus(id, status) {
    try {
      await client.put(`/admin/orders/${id}/status`, { status })
      load()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div>
      <div className="page-header"><h2>Orders</h2></div>

      <div className="card">
        {loading ? (
          <p className="muted">Loading…</p>
        ) : (
          <table>
            <thead>
              <tr><th>Order</th><th>Fulfilment</th><th>Rider</th><th>Customer address</th><th>Items</th><th>Total</th><th>Status</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}<div className="muted" style={{ fontSize: 11.5 }}>{new Date(o.placedAt).toLocaleString()}</div></td>
                  <td><strong>{o.darkStoreName}</strong><div className="muted" style={{ fontSize: 11.5 }}>{o.distanceKm} km · {o.estimatedMinutes} min ETA</div></td>
                  <td>{o.riderName ? <><strong>{o.riderName}</strong><div className="muted" style={{ fontSize: 11.5 }}>{o.riderVehicleNumber} · {o.riderPhone}</div></> : <span className="muted">Unassigned</span>}</td>
                  <td className="muted">{o.addressLine}, {o.city} {o.pincode}</td>
                  <td>{o.items.length}</td>
                  <td>₹{o.grandTotal}</td>
                  <td>
                    <select
                      className="status-select"
                      value={o.status}
                      disabled={NEXT[o.status].length === 0}
                      onChange={(e) => updateStatus(o.id, e.target.value)}
                    >
                      <option value={o.status}>{o.status.replaceAll('_', ' ')}</option>
                      {NEXT[o.status].map((s) => <option key={s} value={s}>{s.replaceAll('_', ' ')}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
