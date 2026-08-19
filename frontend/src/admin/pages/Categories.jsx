import { useEffect, useState } from 'react'
import client from '../../api/client'

const empty = { name: '', imageUrl: '', sortOrder: 0 }

export default function Categories() {
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  function load() {
    client.get('/categories').then(({ data }) => setCategories(data))
  }
  useEffect(load, [])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      if (editingId) {
        await client.put(`/admin/categories/${editingId}`, form)
      } else {
        await client.post('/admin/categories', form)
      }
      setForm(empty)
      setEditingId(null)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  function edit(c) {
    setEditingId(c.id)
    setForm({ name: c.name, imageUrl: c.imageUrl || '', sortOrder: c.sortOrder })
  }

  async function remove(id) {
    if (!confirm('Delete this category?')) return
    try {
      await client.delete(`/admin/categories/${id}`)
      load()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div>
      <div className="page-header"><h2>Categories</h2></div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 12 }}>{editingId ? 'Edit category' : 'New category'}</h3>
        <form onSubmit={onSubmit}>
          <div className="form-grid">
            <div className="field">
              <label>Name</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="field">
              <label>Sort order</label>
              <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
            </div>
          </div>
          <div className="field">
            <label>Image URL (optional)</label>
            <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
          </div>
          {error && <p className="error-text">{error}</p>}
          <button className="btn">{editingId ? 'Save changes' : 'Add category'}</button>
          {editingId && (
            <button type="button" className="btn btn-outline" style={{ marginLeft: 8 }}
              onClick={() => { setEditingId(null); setForm(empty) }}>Cancel</button>
          )}
        </form>
      </div>

      <div className="card">
        <table>
          <thead><tr><th>Name</th><th>Sort order</th><th></th></tr></thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.sortOrder}</td>
                <td>
                  <button className="btn btn-outline btn-sm" onClick={() => edit(c)}>Edit</button>
                  <button className="btn btn-danger btn-sm" style={{ marginLeft: 8 }} onClick={() => remove(c.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
