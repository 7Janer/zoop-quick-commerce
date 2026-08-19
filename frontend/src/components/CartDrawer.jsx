import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

export default function CartDrawer() {
  const { cart, isOpen, setIsOpen, setQuantity } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  if (!isOpen) return null

  function goCheckout() {
    setIsOpen(false)
    navigate(user ? '/checkout' : '/login?next=/checkout')
  }

  return (
    <>
      <div className="overlay" onClick={() => setIsOpen(false)} />
      <div className="drawer">
        <div className="drawer-header">
          <h3>Your cart</h3>
          <button className="icon-btn" onClick={() => setIsOpen(false)}>✕</button>
        </div>

        <div className="drawer-body">
          {cart.items.length > 0 && (
            <div className={`delivery-saver ${Number(cart.amountForFreeDelivery) === 0 ? 'unlocked' : ''}`}>
              {Number(cart.amountForFreeDelivery) === 0
                ? '🎉 You unlocked free delivery'
                : `Add ₹${Number(cart.amountForFreeDelivery).toFixed(2)} more for free delivery above ₹${cart.freeDeliveryAbove}`}
            </div>
          )}
          {cart.hasPriceChanges && <div className="price-change-alert">Your cart value changed because an admin updated one or more product prices. Current prices are shown below.</div>}
          {cart.items.length === 0 ? (
            <div className="empty-state">
              <div className="emoji">🛒</div>
              <div>Your cart is empty</div>
            </div>
          ) : (
            cart.items.map((item) => (
              <div className="cart-line" key={item.productId}>
                <div className="cart-line-thumb">🛍️</div>
                <div className="cart-line-info">
                  <div className="cart-line-name">{item.productName}</div>
                  <div className="cart-line-unit">{item.unit}</div>
                  <div className="cart-line-unit">₹{item.price}{item.priceChanged && <span className="price-changed-tag"> changed from ₹{item.previousPrice}</span>}</div>
                </div>
                <div className="qty-stepper">
                  <button onClick={() => setQuantity(item.productId, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => setQuantity(item.productId, item.quantity + 1)}>+</button>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="drawer-footer">
            <div className="row-between" style={{ marginBottom: 6 }}>
              <span className="muted">Items total</span>
              <span>₹{cart.itemsTotal}</span>
            </div>
            <div className="row-between" style={{ marginBottom: 6 }}>
              <span className="muted">Delivery fee</span>
              <span>{Number(cart.deliveryFee) === 0 ? 'FREE' : `₹${cart.deliveryFee}`}</span>
            </div>
            <div className="row-between" style={{ marginBottom: 14, fontWeight: 700 }}>
              <span>To pay</span>
              <span>₹{cart.grandTotal}</span>
            </div>
            <button className="btn btn-block" onClick={goCheckout}>
              Proceed to checkout
            </button>
          </div>
        )}
      </div>
    </>
  )
}
