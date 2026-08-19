import { useEffect, useState } from 'react'
import client from '../../api/client'

const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED']

export default function AdminSupport() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [replies, setReplies] = useState({})

  function load() {
    client.get('/admin/support').then(({ data }) => setTickets(data)).finally(() => setLoading(false))
  }
  useEffect(load, [])

  async function updateStatus(id, status) {
    try {
      await client.put(`/admin/support/${id}/status`, { status })
      load()
    } catch (err) {
      alert(err.message)
    }
  }

  async function sendReply(id) {
    const reply = replies[id]?.trim()
    if (!reply) return
    try {
      await client.put(`/admin/support/${id}/reply`, { reply })
      setReplies((current) => ({ ...current, [id]: '' }))
      load()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div>
      <div className="page-header"><h2>Customer support</h2><span className="muted">{tickets.filter((t) => t.status !== 'RESOLVED').length} active</span></div>
      <div className="card">
        {loading ? <p className="muted">Loading…</p> : tickets.length === 0 ? <p className="muted">No support requests.</p> : (
          <table>
            <thead><tr><th>Request</th><th>Customer</th><th>Issue and response</th><th>Contact</th><th>Status</th></tr></thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td><strong>#{ticket.id} · {ticket.type}</strong><div className="muted" style={{ fontSize: 11.5 }}>{ticket.orderId ? `Order #${ticket.orderId} · ` : ''}{new Date(ticket.createdAt).toLocaleString()}</div></td>
                  <td>{ticket.customerName}<div className="muted" style={{ fontSize: 11.5 }}>{ticket.customerEmail}</div></td>
                  <td style={{ minWidth: 320, maxWidth: 440 }}>
                    <div className="customer-message-box">
                      <span>Customer message</span>
                      <p>{ticket.message}</p>
                    </div>
                    {ticket.adminReply && <div className="admin-reply-preview"><strong>Last response:</strong> {ticket.adminReply}</div>}
                    <label className="admin-reply-label">Your response</label>
                    <textarea className="support-reply-input" rows={2} maxLength={1000} value={replies[ticket.id] || ''}
                      onChange={(e) => setReplies((current) => ({ ...current, [ticket.id]: e.target.value }))} placeholder="Write a response to the customer…" />
                    <button className="btn btn-sm" disabled={!replies[ticket.id]?.trim()} onClick={() => sendReply(ticket.id)}>Send response</button>
                  </td>
                  <td>{ticket.type === 'CALL' ? <a className="btn btn-sm" href={`tel:${ticket.customerPhone}`}>Call {ticket.customerPhone}</a> : <span className="muted">Message request</span>}</td>
                  <td>
                    <select className="status-select" value={ticket.status} onChange={(e) => updateStatus(ticket.id, e.target.value)}>
                      {STATUSES.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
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
