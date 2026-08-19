export default function LocationMap({ latitude, longitude, address }) {
  const lat = Number(latitude)
  const lng = Number(longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !latitude || !longitude) return null

  const delta = 0.008
  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat},${lng}`
  const openMap = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`

  return (
    <div className="map-preview">
      <div className="row-between map-preview-title">
        <div><strong>📍 Delivery point</strong><div className="muted">{address || 'Confirm that the pin matches your address'}</div></div>
        <a href={openMap} target="_blank" rel="noreferrer">Open map</a>
      </div>
      <iframe title="Pinned delivery location" src={src} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
    </div>
  )
}
