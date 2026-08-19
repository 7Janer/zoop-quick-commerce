import { useEffect, useState } from 'react'
import client from '../../api/client'

export default function Inventory() {
  const [stores, setStores] = useState([])
  const [storeId, setStoreId] = useState('')
  const [inventory, setInventory] = useState([])
  const [products, setProducts] = useState([])
  const [form, setForm] = useState({ productId: '', quantity: '', lowStockThreshold: 10 })
  const [error, setError] = useState('')

  useEffect(() => {
    client.get('/darkstores').then(({ data }) => {
      setStores(data)
      if (data.length > 0) setStoreId(String(data[0].id))
    })
    client.get('/products').then(({ data }) => setProducts(data))
  }, [])

  function loadInventory(id) {
    if (!id) return
    client.get('/admin/inventory', { params: { darkStoreId: id } }).then(({ data }) => setInventory(data))
  }
  useEffect(() => loadInventory(storeId), [storeId])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      await client.put('/admin/inventory', {
        darkStoreId: Number(storeId),
        productId: Number(form.productId),
        quantity: Number(form.quantity),
        lowStockThreshold: Number(form.lowStockThreshold),
      })
      setForm({ productId: '', quantity: '', lowStockThreshold: 10 })
      loadInventory(storeId)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h2>Inventory</h2>
        <select className="status-select" value={storeId} onChange={(e) => setStoreId(e.target.value)}>
          {stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 12 }}>Update stock</h3>
        <form onSubmit={onSubmit}>
          <div className="form-grid">
            <div className="field">
              <label>Product</label>
              <select required value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}>
                <option value="">Select product</option>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Quantity</label>
              <input required type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            </div>
            <div className="field">
              <label>Low-stock threshold</label>
              <input type="number" min="0" value={form.lowStockThreshold} onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })} />
            </div>
          </div>
          {error && <p className="error-text">{error}</p>}
          <button className="btn">Save stock level</button>
        </form>
      </div>

      <div className="card">
        <table>
          <thead><tr><th>Product</th><th>Quantity</th><th>Threshold</th><th></th></tr></thead>
          <tbody>
            {inventory.map((i) => (
              <tr key={i.id}>
                <td>{i.productName}</td>
                <td>{i.quantity}</td>
                <td>{i.lowStockThreshold}</td>
                <td>
                  {i.quantity <= i.lowStockThreshold
                    ? <span className="pill pill-low">Low stock</span>
                    : <span className="pill pill-ok">In stock</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
