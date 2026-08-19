import { useEffect, useState } from 'react'
import client from '../../api/client'

const empty = { name: '', description: '', imageUrl: '', price: '', mrp: '', unit: '', categoryId: '' }

export default function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  function load() {
    client.get('/products').then(({ data }) => setProducts(data))
    client.get('/categories').then(({ data }) => setCategories(data))
  }
  useEffect(load, [])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    const payload = {
      ...form,
      price: Number(form.price),
      mrp: form.mrp ? Number(form.mrp) : null,
      categoryId: Number(form.categoryId),
    }
    try {
      if (editingId) {
        await client.put(`/admin/products/${editingId}`, payload)
      } else {
        await client.post('/admin/products', payload)
      }
      setForm(empty)
      setEditingId(null)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  function edit(p) {
    setEditingId(p.id)
    setForm({
      name: p.name, description: p.description || '', imageUrl: p.imageUrl || '',
      price: p.price, mrp: p.mrp || '', unit: p.unit || '', categoryId: p.categoryId,
    })
  }

  async function remove(id) {
    if (!confirm('Deactivate this product?')) return
    try {
      await client.delete(`/admin/products/${id}`)
      load()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div>
      <div className="page-header"><h2>Products</h2></div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 12 }}>{editingId ? 'Edit product' : 'New product'}</h3>
        <form onSubmit={onSubmit}>
          <div className="form-grid">
            <div className="field">
              <label>Name</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="field">
              <label>Category</label>
              <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                <option value="">Select category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Price (₹)</label>
              <input required type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
            <div className="field">
              <label>MRP (₹, optional)</label>
              <input type="number" step="0.01" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })} />
            </div>
            <div className="field">
              <label>Unit</label>
              <input placeholder="500 g / 1 L / 6 pcs" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            </div>
            <div className="field">
              <label>Image URL (optional)</label>
              <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
            </div>
          </div>
          <div className="field">
            <label>Description</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          {error && <p className="error-text">{error}</p>}
          <button className="btn">{editingId ? 'Save changes' : 'Add product'}</button>
          {editingId && (
            <button type="button" className="btn btn-outline" style={{ marginLeft: 8 }}
              onClick={() => { setEditingId(null); setForm(empty) }}>Cancel</button>
          )}
        </form>
      </div>

      <div className="card">
        <table>
          <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name} <span className="muted">({p.unit})</span></td>
                <td>{p.categoryName}</td>
                <td>₹{p.price}</td>
                <td>{p.availableQuantity}</td>
                <td>{p.active ? <span className="pill pill-ok">Active</span> : <span className="pill pill-low">Inactive</span>}</td>
                <td>
                  <button className="btn btn-outline btn-sm" onClick={() => edit(p)}>Edit</button>
                  <button className="btn btn-danger btn-sm" style={{ marginLeft: 8 }} onClick={() => remove(p.id)}>Deactivate</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
