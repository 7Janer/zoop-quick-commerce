import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import client from '../api/client'

export default function Support() {
  const [searchParams] = useSearchParams()
  const [orderId, setOrderId] = useState(searchParams.get('orderId') || '')
  const [type, setType] = useState('CHAT')
  const [message, setMessage] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [tickets, setTickets] = useState([])
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function load() {
    client.get('/support').then(({ data }) => setTickets(data)).catch(() => {})
  }
  useEffect(() => {
    load()
    const timer = setInterval(load, 10000)
    return () => clearInterval(timer)
  }, [])

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await client.post('/support', {
        orderId: orderId ? Number(orderId) : null,
        type,
        message,
        contactPhone: type === 'CALL' ? contactPhone : ''
      })
      setMessage('')
      setNotice(type === 'CALL'
        ? 'Call request sent to the admin support queue. An admin can call your registered number.'
        : 'Support request sent to the admin queue.')
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container support-layout">
      <div>
        <h2 style={{ marginBottom: 16 }}>Customer support</h2>
        <form className="order-card" onSubmit={submit}>
          <div className="field">
            <label>Order number (optional)</label>
            <input type="number" min="1" value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="Example: 12" />
          </div>
          <div className="field">
            <label>How should we help?</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="CHAT">Message support</option>
              <option value="CALL">Request a call from an agent</option>
            </select>
          </div>
          <div className="field">
            <label>Describe the issue</label>
            <textarea required maxLength={500} rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us what happened…" />
          </div>
          {type === 'CALL' && (
            <div className="field">
              <label>Callback number</label>
              <input required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10}
                value={contactPhone} onChange={(e) => setContactPhone(e.target.value.replace(/\D/g, ''))} placeholder="9876543210" />
            </div>
          )}
          {notice && <p className="success-text">{notice}</p>}
          {error && <p className="error-text">{error}</p>}
          <button className="btn btn-block" disabled={busy}>{busy ? 'Sending…' : type === 'CALL' ? 'Request agent call' : 'Send to support'}</button>
        </form>
      </div>

      <div>
        <h3 style={{ marginBottom: 16 }}>Your requests</h3>
        {tickets.length === 0 ? <div className="order-card muted">No support requests yet.</div> : tickets.map((ticket) => (
          <div className="order-card" key={ticket.id}>
            <div className="row-between"><strong>#{ticket.id} · {ticket.type}</strong><span className="status-pill status-CONFIRMED">{ticket.status.replaceAll('_', ' ')}</span></div>
            <p style={{ margin: '10px 0 6px' }}>{ticket.message}</p>
            {ticket.adminReply && (
              <div className="support-reply"><strong>Admin response</strong><p>{ticket.adminReply}</p><small>{new Date(ticket.repliedAt).toLocaleString()}</small></div>
            )}
            <div className="muted" style={{ fontSize: 12 }}>{ticket.orderId ? `Order #${ticket.orderId} · ` : ''}{new Date(ticket.createdAt).toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
