import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client'
import { useCart } from '../context/CartContext'
import LocationMap from '../components/LocationMap'

export default function Checkout() {
  const { cart, refresh } = useCart()
  const navigate = useNavigate()

  const [addressLine, setAddressLine] = useState('')
  const [city, setCity] = useState('')
  const [pincode, setPincode] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [locationMessage, setLocationMessage] = useState('Location is used to select the nearest dark store.')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState(null)
  const [reviewedCart, setReviewedCart] = useState(null)

  function orderPayload(expectedGrandTotal = null) {
    const payload = {
      addressLine: addressLine.trim(),
      city: city.trim(),
      pincode,
      latitude: Number(latitude),
      longitude: Number(longitude)
    }
    if (expectedGrandTotal !== null) payload.expectedGrandTotal = expectedGrandTotal
    return payload
  }

  async function reviewOrder(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const latestCart = await refresh()
      const { data } = await client.post('/orders/preview', orderPayload())
      localStorage.setItem('zoop_delivery_location', JSON.stringify({ latitude: Number(latitude), longitude: Number(longitude) }))
      setPreview(data)
      setReviewedCart(latestCart || cart)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function confirmOrder() {
    setError('')
    setBusy(true)
    try {
      const { data } = await client.post('/orders', orderPayload(preview.grandTotal))
      await refresh()
      navigate(`/orders/${data.id}`)
    } catch (err) {
      setError(err.message)
      if (err.message.includes('cart value changed')) {
        await refresh()
        setPreview(null)
        setReviewedCart(null)
      }
    } finally {
      setBusy(false)
    }
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationMessage('Geolocation is unavailable. Enter the coordinates manually.')
      return
    }
    setLocationMessage('Finding your location…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLatitude(coords.latitude.toFixed(6))
        setLongitude(coords.longitude.toFixed(6))
        setLocationMessage('Location captured. We will allocate the nearest stocked dark store.')
      },
      () => setLocationMessage('Location permission was denied. Enter the coordinates manually.'),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  if (cart.items.length === 0) {
    return (
      <div className="container">
        <div className="empty-state">
          <div className="emoji">🛒</div>
          <div>Your cart is empty. Add a few items to check out.</div>
        </div>
      </div>
    )
  }

  if (preview) {
    const confirmationCart = reviewedCart || cart
    return (
      <div className="container" style={{ maxWidth: 640, paddingTop: 24, paddingBottom: 40 }}>
        <h2 style={{ marginBottom: 18 }}>Confirm your order</h2>
        <div className="order-card">
          <div className="confirm-banner">
            <strong>⚡ Delivery in approximately {preview.estimatedMinutes} minutes</strong>
            <div>{preview.darkStoreName} · {preview.distanceKm} km away</div>
            <div>Expected by {new Date(preview.estimatedDeliveryAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
          </div>

          <p className="muted" style={{ fontSize: 13 }}>Deliver to</p>
          <p style={{ marginTop: 5 }}>{addressLine}, {city} {pincode}</p>

          <p className="muted" style={{ fontSize: 13, marginTop: 18 }}>Items</p>
          {(preview.cartValueChanged || confirmationCart.hasPriceChanges) && (
            <div className="price-change-alert">Your cart value changed after a product price was updated. Please check the current prices and total before confirming.</div>
          )}
          {confirmationCart.items.map((item) => (
            <div className="row-between review-line" key={item.productId}>
              <span>{item.productName} × {item.quantity}{item.priceChanged && <small className="price-changed-tag"> · ₹{item.previousPrice} → ₹{item.price}</small>}</span>
              <span>₹{Number(item.lineTotal).toFixed(2)}</span>
            </div>
          ))}

          <div className="row-between" style={{ marginTop: 14 }}><span className="muted">Items total</span><span>₹{preview.itemsTotal}</span></div>
          <div className="row-between" style={{ marginTop: 6 }}><span className="muted">Delivery fee</span><span>{Number(preview.deliveryFee) === 0 ? 'FREE' : `₹${preview.deliveryFee}`}</span></div>
          <div className="row-between" style={{ marginTop: 8, fontWeight: 700 }}><span>To pay</span><span>₹{preview.grandTotal}</span></div>
          <div className="delivery-policy">Free delivery on item totals of ₹{confirmationCart.freeDeliveryAbove} or more.</div>

          <div className="rule-note">You can cancel for 1 minute after placing the order. Stock is checked again when you confirm.</div>
          {error && <p className="error-text" style={{ marginBottom: 10 }}>{error}</p>}
          <button className="btn btn-block" disabled={busy} onClick={confirmOrder}>
            {busy ? 'Placing order…' : `Confirm and place order · ₹${preview.grandTotal}`}
          </button>
          <button className="btn btn-secondary btn-block" style={{ marginTop: 10 }} disabled={busy} onClick={() => setPreview(null)}>Edit delivery details</button>
        </div>
      </div>
    )
  }

  return (
    <div className="container" style={{ maxWidth: 640, paddingTop: 24, paddingBottom: 40 }}>
      <h2 style={{ marginBottom: 18 }}>Delivery details</h2>

      <form onSubmit={reviewOrder} className="order-card">
        <div className="field">
          <label>Address</label>
          <textarea required rows={3} value={addressLine} onChange={(e) => setAddressLine(e.target.value)}
            placeholder="Flat / house no, building, street" />
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div className="field" style={{ flex: 1 }}>
            <label>City</label>
            <input required minLength={2} maxLength={80} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Bengaluru" />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Pincode</label>
            <input required inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6}
              value={pincode} onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))} placeholder="560034" />
          </div>
        </div>

        <div className="location-box">
          <div className="row-between" style={{ gap: 12 }}>
            <div>
              <strong>Delivery location</strong>
              <p className="muted" style={{ fontSize: 12.5, marginTop: 4 }}>{locationMessage}</p>
            </div>
            <button type="button" className="btn btn-secondary" onClick={useCurrentLocation}>Use current location</button>
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
            <div className="field" style={{ flex: 1, marginBottom: 0 }}>
              <label>Latitude</label>
              <input required type="number" min="-90" max="90" step="any" value={latitude}
                onChange={(e) => setLatitude(e.target.value)} placeholder="12.9352" />
            </div>
            <div className="field" style={{ flex: 1, marginBottom: 0 }}>
              <label>Longitude</label>
              <input required type="number" min="-180" max="180" step="any" value={longitude}
                onChange={(e) => setLongitude(e.target.value)} placeholder="77.6245" />
            </div>
          </div>
          <LocationMap latitude={latitude} longitude={longitude} address={[addressLine, city, pincode].filter(Boolean).join(', ')} />
        </div>

        <div className="row-between" style={{ marginTop: 16, marginBottom: 6 }}>
          <span className="muted">Items total</span>
          <span>₹{cart.itemsTotal}</span>
        </div>
        <div className="row-between" style={{ marginBottom: 6 }}>
          <span className="muted">Delivery fee</span>
          <span>{Number(cart.deliveryFee) === 0 ? 'FREE' : `₹${cart.deliveryFee}`}</span>
        </div>
        <div className="row-between" style={{ marginBottom: 16, fontWeight: 700, fontSize: 16 }}>
          <span>To pay</span>
          <span>₹{cart.grandTotal}</span>
        </div>
        <div className="delivery-policy">
          {Number(cart.amountForFreeDelivery) === 0
            ? '🎉 Free delivery unlocked'
            : `Add ₹${Number(cart.amountForFreeDelivery).toFixed(2)} more for free delivery above ₹${cart.freeDeliveryAbove}`}
        </div>

        {error && <p className="error-text">{error}</p>}

        <button className="btn btn-block" disabled={busy}>
          {busy ? 'Checking availability…' : 'Review delivery time and order'}
        </button>
      </form>
    </div>
  )
}
