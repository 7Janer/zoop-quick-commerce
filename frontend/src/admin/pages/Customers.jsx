import { useEffect, useState } from 'react'
import client from '../../api/client'

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    client.get('/admin/customers').then(({ data }) => setCustomers(data)).finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <div className="page-header"><h2>Customers</h2><span className="muted">{customers.length} registered</span></div>
      <div className="card">
        {loading ? <p className="muted">Loading…</p> : customers.length === 0 ? <p className="muted">No customers yet.</p> : (
          <table>
            <thead><tr><th>Customer</th><th>Email</th><th>Phone</th><th>Orders</th><th>Joined</th></tr></thead>
            <tbody>{customers.map((customer) => (
              <tr key={customer.id}>
                <td><strong>{customer.name}</strong><div className="muted" style={{ fontSize: 11.5 }}>ID #{customer.id}</div></td>
                <td><a href={`mailto:${customer.email}`}>{customer.email}</a></td>
                <td>{customer.phone ? <a href={`tel:${customer.phone}`}>{customer.phone}</a> : <span className="muted">Not provided</span>}</td>
                <td>{customer.orderCount}</td>
                <td>{new Date(customer.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </div>
  )
}
