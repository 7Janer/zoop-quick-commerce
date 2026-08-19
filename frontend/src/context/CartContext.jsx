import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import client from '../api/client'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

const emptyCart = { items: [], itemsTotal: 0, deliveryFee: 0, grandTotal: 0, hasPriceChanges: false, freeDeliveryAbove: 199, amountForFreeDelivery: 199 }

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useState(emptyCart)
  const [isOpen, setIsOpen] = useState(false)

  const refresh = useCallback(async () => {
    if (!user || user.role !== 'CUSTOMER') {
      setCart(emptyCart)
      return
    }
    try {
      const { data } = await client.get('/cart')
      setCart(data)
      return data
    } catch {
      setCart(emptyCart)
      return emptyCart
    }
  }, [user])

  useEffect(() => { refresh() }, [refresh])

  async function addItem(productId, quantity = 1) {
    if (user?.role === 'ADMIN') throw new Error('Admin accounts cannot create customer carts.')
    const { data } = await client.post('/cart/items', { productId, quantity })
    setCart(data)
    setIsOpen(true)
  }

  async function setQuantity(productId, quantity) {
    const { data } = await client.put(`/cart/items/${productId}`, { quantity })
    setCart(data)
  }

  async function removeItem(productId) {
    const { data } = await client.delete(`/cart/items/${productId}`)
    setCart(data)
  }

  const itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider value={{ cart, itemCount, isOpen, setIsOpen, addItem, setQuantity, removeItem, refresh }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
