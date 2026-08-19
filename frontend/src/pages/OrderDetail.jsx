import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import client from '../api/client'

const STEPS = ['PLACED', 'CONFIRMED', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED']

export default function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [cancelling, setCancelling] = useState(false)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    let active = true
    const load = () => client.get(`/orders/${id}`).then(({ data }) => active && setOrder(data))
    load()
    const timer = setInterval(() => {
      if (active) load()
    }, 15000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [id])

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  async function cancelOrder() {
    if (!window.confirm('Cancel this order?')) return
    setError('')
    setCancelling(true)
    try {
      const { data } = await client.post(`/orders/${id}/cancel`)
      setOrder(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setCancelling(false)
    }
  }

  if (!order) return <div className="container" style={{ paddingTop: 24 }}>Loading…</div>

  const currentIndex = STEPS.indexOf(order.status)
  const cancelled = order.status === 'CANCELLED'
  const secondsLeft = Math.max(0, Math.ceil((new Date(order.cancellableUntil).getTime() - now) / 1000))
  const canCancel = order.canCancel && secondsLeft > 0

  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 40, maxWidth: 640 }}>
      <div className="order-card">
        <div className="row-between">
          <h2>Order #{order.id}</h2>
          <span className={`status-pill status-${order.status}`}>{order.status.replaceAll('_', ' ')}</span>
        </div>

        {!cancelled && (
          <div className="tracker">
            {STEPS.map((step, idx) => (
              <div key={step} className={`tracker-step ${idx <= currentIndex ? 'done' : ''}`}>
                {idx > 0 && <div className="tracker-line" />}
                <div className="dot" />
                <div className="label">{step.replaceAll('_', ' ')}</div>
              </div>
            ))}
          </div>
        )}

        {!cancelled && order.status !== 'DELIVERED' && (
          <div className="eta-card">
            <strong>⚡ Estimated delivery in {order.estimatedMinutes} minutes</strong>
            <div style={{ fontSize: 13, marginTop: 5 }}>
              Fulfilled by {order.darkStoreName} · {order.distanceKm} km away
            </div>
            <div style={{ fontSize: 12.5, marginTop: 3 }}>
              Expected by {new Date(order.estimatedDeliveryAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        )}

        {!cancelled && order.riderName && (
          <div className="rider-card">
            <div className="rider-avatar">🛵</div>
            <div>
              <strong>{order.riderName}</strong>
              <div className="muted" style={{ fontSize: 12.5 }}>{order.riderVehicleNumber}</div>
            </div>
            <a className="btn btn-sm" href={`tel:${order.riderPhone}`}>Call rider</a>
          </div>
        )}

        {cancelled && <div className="eta-card" style={{ background: '#fff3f3', color: '#a42424' }}>Order cancelled.</div>}

        <p className="muted" style={{ fontSize: 13, marginTop: 18 }}>Deliver to</p>
        <p style={{ marginBottom: 16 }}>{order.addressLine}, {order.city} {order.pincode}</p>

        <h3 style={{ marginBottom: 10 }}>Bill details</h3>
        {order.items.map((item, idx) => (
          <div className="row-between" key={idx} style={{ padding: '8px 0', borderBottom: '1px solid var(--line)' }}>
            <span>{item.productName}<div className="muted" style={{ fontSize: 11.5 }}>₹{Number(item.price).toFixed(2)} × {item.quantity}</div></span>
            <span>₹{(Number(item.price) * item.quantity).toFixed(2)}</span>
          </div>
        ))}

        <div className="bill-breakup">
          <div className="row-between"><span className="muted">Item subtotal</span><span>₹{Number(order.itemsTotal).toFixed(2)}</span></div>
          <div className="row-between"><span className="muted">Delivery fee</span><span>{Number(order.deliveryFee) === 0 ? 'FREE' : `₹${Number(order.deliveryFee).toFixed(2)}`}</span></div>
          <div className="row-between"><span className="muted">Taxes and other charges</span><span>₹0.00</span></div>
          <div className="row-between bill-total"><span>Grand total</span><span>₹{Number(order.grandTotal).toFixed(2)}</span></div>
        </div>

        {error && <p className="error-text" style={{ marginTop: 12 }}>{error}</p>}
        {canCancel && (
          <button className="btn btn-secondary btn-block" style={{ marginTop: 16 }} disabled={cancelling} onClick={cancelOrder}>
            {cancelling ? 'Cancelling…' : `Cancel order · ${secondsLeft}s left`}
          </button>
        )}
        {!cancelled && !canCancel && order.status !== 'DELIVERED' && (
          <p className="muted" style={{ marginTop: 14, fontSize: 12.5, textAlign: 'center' }}>The 1-minute cancellation window has ended.</p>
        )}
        <Link className="btn btn-outline btn-block" style={{ marginTop: 10, textAlign: 'center' }} to={`/support?orderId=${order.id}`}>
          Get help with this order
        </Link>
      </div>
    </div>
  )
}
