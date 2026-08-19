import { useEffect, useState } from 'react'
import client from '../../api/client'

const empty = { name: '', address: '', lat: '', lng: '' }

export default function DarkStores() {
  const [stores, setStores] = useState([])
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  function load() {
    client.get('/darkstores').then(({ data }) => setStores(data))
  }
  useEffect(load, [])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    const payload = { ...form, lat: form.lat ? Number(form.lat) : null, lng: form.lng ? Number(form.lng) : null }
    try {
      if (editingId) {
        await client.put(`/admin/darkstores/${editingId}`, payload)
      } else {
        await client.post('/admin/darkstores', payload)
      }
      setForm(empty)
      setEditingId(null)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  function edit(s) {
    setEditingId(s.id)
    setForm({ name: s.name, address: s.address || '', lat: s.lat || '', lng: s.lng || '' })
  }

  async function toggleActive(s) {
    try {
      await client.patch(`/admin/darkstores/${s.id}/active?active=${!s.active}`)
      load()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div>
      <div className="page-header"><h2>Dark stores</h2></div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 12 }}>{editingId ? 'Edit dark store' : 'New dark store'}</h3>
        <form onSubmit={onSubmit}>
          <div className="form-grid">
            <div className="field">
              <label>Name</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="field">
              <label>Address</label>
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="field">
              <label>Latitude</label>
              <input type="number" step="any" value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} />
            </div>
            <div className="field">
              <label>Longitude</label>
              <input type="number" step="any" value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} />
            </div>
          </div>
          {error && <p className="error-text">{error}</p>}
          <button className="btn">{editingId ? 'Save changes' : 'Add dark store'}</button>
          {editingId && (
            <button type="button" className="btn btn-outline" style={{ marginLeft: 8 }}
              onClick={() => { setEditingId(null); setForm(empty) }}>Cancel</button>
          )}
        </form>
      </div>

      <div className="card">
        <table>
          <thead><tr><th>Name</th><th>Address</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {stores.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td className="muted">{s.address}</td>
                <td>{s.active ? <span className="pill pill-ok">Active</span> : <span className="pill pill-low">Inactive</span>}</td>
                <td>
                  <button className="btn btn-outline btn-sm" onClick={() => edit(s)}>Edit</button>
                  <button className="btn btn-sm" style={{ marginLeft: 8 }} onClick={() => toggleActive(s)}>
                    {s.active ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
