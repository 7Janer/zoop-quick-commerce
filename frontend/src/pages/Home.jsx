import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import client from '../api/client'
import CategoryChips from '../components/CategoryChips'
import ProductCard from '../components/ProductCard'

export default function Home() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') || ''

  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [locationVersion, setLocationVersion] = useState(0)
  const [hasLocation, setHasLocation] = useState(() => Boolean(localStorage.getItem('zoop_delivery_location')))
  const [locationMessage, setLocationMessage] = useState('')

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationMessage('Location is unavailable in this browser.')
      return
    }
    setLocationMessage('Finding your location…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        localStorage.setItem('zoop_delivery_location', JSON.stringify({ latitude: coords.latitude, longitude: coords.longitude }))
        setHasLocation(true)
        setLocationVersion((value) => value + 1)
        setLocationMessage('Showing live stock from your nearest Zoop store.')
      },
      () => setLocationMessage('Location permission was denied.'),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  useEffect(() => {
    client.get('/categories').then(({ data }) => setCategories(data)).catch(() => {})
  }, [])

  useEffect(() => {
    let active = true
    const load = () => {
      const params = {}
      if (q) params.q = q
      else if (activeId) params.categoryId = activeId
      const savedLocation = JSON.parse(localStorage.getItem('zoop_delivery_location') || 'null')
      if (savedLocation) {
        params.latitude = savedLocation.latitude
        params.longitude = savedLocation.longitude
      }
      client.get('/products', { params })
        .then(({ data }) => active && setProducts(data))
        .finally(() => active && setLoading(false))
    }
    setLoading(true)
    load()
    const timer = setInterval(load, 10000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [activeId, q, locationVersion])

  return (
    <div>
      {!q && (
        <section className="home-hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <span className="hero-eyebrow">⚡ Your neighbourhood store, online</span>
              <h1>Groceries at your door before the tea gets cold.</h1>
              <p>Fresh produce, daily essentials and late-night cravings—picked from a nearby dark store with live stock.</p>
              <div className="hero-actions">
                <a className="btn btn-lime" href="#products">Shop essentials</a>
                <span className="hero-delivery">Free delivery above <strong>₹199</strong></span>
              </div>
            </div>
            <div className="hero-visual" aria-label="A basket of grocery essentials">
              <div className="hero-orbit orbit-one">🥛</div>
              <div className="hero-orbit orbit-two">🍪</div>
              <div className="hero-orbit orbit-three">🥭</div>
              <div className="hero-basket"><span>🛍️</span><strong>Fresh picks</strong><small>from a store near you</small></div>
            </div>
          </div>
        </section>
      )}

      {!q && (
        <div className="container benefit-grid">
          <div><span>⏱️</span><strong>10-minute ETA</strong><small>Fast local fulfilment</small></div>
          <div><span>🛵</span><strong>Free above ₹199</strong><small>Delivery fee waived</small></div>
          <div><span>📦</span><strong>Live store stock</strong><small>Updates after every order</small></div>
        </div>
      )}

      <div className="container">
        <div className="location-strip">
          <span>{locationMessage || (hasLocation ? 'Showing stock near your saved delivery location.' : 'Set your location to see exact stock from the nearest store.')}</span>
          <button className="btn btn-secondary btn-sm" onClick={useCurrentLocation}>{hasLocation ? 'Update location' : 'Use current location'}</button>
        </div>
      </div>
      {!q && <CategoryChips categories={categories} activeId={activeId} onSelect={setActiveId} />}

      <div className="container" id="products">
        <h2 className="section-title">
          {q ? `Results for "${q}"` : activeId ? categories.find((c) => c.id === activeId)?.name : 'Popular near you'}
        </h2>

        {loading ? (
          <p className="muted">Loading products…</p>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div className="emoji">🔎</div>
            <div>No products found. Try another search.</div>
          </div>
        ) : (
          <div className="product-grid">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}

        <p className="footer-note">Zoop — groceries delivered from a store near you, in minutes ⚡</p>
      </div>
    </div>
  )
}
