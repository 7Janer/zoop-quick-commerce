import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'

const EMOJI_BY_CATEGORY = {
  'Fruits & Vegetables': '🥭',
  'Dairy & Breakfast': '🥛',
  'Snacks & Munchies': '🍪',
  'Cold Drinks & Juices': '🥤',
}

export default function ProductCard({ product }) {
  const { cart, addItem, setQuantity } = useCart()
  const { user } = useAuth()
  const lineItem = cart.items.find((i) => i.productId === product.id)
  const qty = lineItem ? lineItem.quantity : 0
  const emoji = EMOJI_BY_CATEGORY[product.categoryName] || '🛍️'
  const outOfStock = product.availableQuantity <= 0

  return (
    <div className="product-card">
      <span className="min-badge">⚡ 10 MIN</span>
      <div className="product-thumb">{emoji}</div>
      <div className="product-unit">{product.unit}</div>
      <div className="product-name">{product.name}</div>
      <div className={`stock-label ${product.availableQuantity <= 5 ? 'stock-low' : ''}`}>
        {outOfStock ? 'Unavailable nearby' : `${product.availableQuantity} available`}
      </div>
      <div className="price-row">
        <div>
          <span className="price">₹{product.price}</span>
          {product.mrp && Number(product.mrp) > Number(product.price) && (
            <span className="mrp">₹{product.mrp}</span>
          )}
        </div>
        {user?.role === 'ADMIN' ? (
          <Link className="add-btn" to="/admin/products">MANAGE</Link>
        ) : outOfStock ? (
          <span className="muted" style={{ fontSize: 12 }}>Out of stock</span>
        ) : qty === 0 ? (
          <button className="add-btn" onClick={() => addItem(product.id, 1)}>ADD</button>
        ) : (
          <div className="qty-stepper">
            <button onClick={() => setQuantity(product.id, qty - 1)}>−</button>
            <span>{qty}</span>
            <button disabled={qty >= product.availableQuantity} onClick={() => setQuantity(product.id, qty + 1)}>+</button>
          </div>
        )}
      </div>
    </div>
  )
}
