import { createContext, useContext, useEffect, useReducer } from 'react'
import { PRODUCTS } from './products.js'

const KEY = 'webshop-cart'
const CartContext = createContext(null)

const stockOf = (id) => PRODUCTS.find((product) => product.id === id)?.stock ?? 0

// The cart is a list of { id, qty }. Every case returns a new list.
const cartReducer = (items, action) => {
  switch (action.type) {
    case 'add':
      return items.some((item) => item.id === action.id)
        ? items.map((item) => (item.id === action.id ? { ...item, qty: Math.min(item.qty + 1, stockOf(item.id)) } : item))
        : [...items, { id: action.id, qty: 1 }]
    case 'setQty':
      return items.map((item) => (item.id === action.id ? { ...item, qty: Math.max(1, Math.min(action.qty, stockOf(item.id))) } : item))
    case 'remove':
      return items.filter((item) => item.id !== action.id)
    case 'clear':
      return []
    default:
      return items
  }
}

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? []
  } catch {
    return []
  }
}

export const CartProvider = ({ children }) => {
  const [items, dispatch] = useReducer(cartReducer, null, load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items))
  }, [items])

  // Join the ids with the catalog; count and total are calculated, never stored.
  const lines = items.map((item) => ({ ...PRODUCTS.find((product) => product.id === item.id), qty: item.qty }))
  const count = lines.reduce((sum, line) => sum + line.qty, 0)
  const total = lines.reduce((sum, line) => sum + line.qty * line.price, 0)

  return <CartContext.Provider value={{ lines, count, total, dispatch }}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
