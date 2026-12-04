import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { DELIVERY_FEE, getProductById } from '../data/product'
import { trackPixelEvent } from '../services/metaPixel'

const CartContext = createContext(null)
const STORAGE_KEY = 'fem10-cart'

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []

    // Sync cached cart items with the latest product catalog (image, price, title)
    return parsed.map((item) => {
      const latest = getProductById(item.id)
      if (!latest) return item
      return {
        ...item,
        title: latest.title,
        price: latest.price,
        priceLabel: latest.priceLabel,
        image: latest.image,
      }
    })
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => loadCart())
  const [isOpen, setIsOpen] = useState(false)
  const [drawerStep, setDrawerStep] = useState('cart') // 'cart' | 'checkout' | 'success'
  const [lastPlacedOrder, setLastPlacedOrder] = useState(null)
  const [flyingJobs, setFlyingJobs] = useState([])
  const timersRef = useRef([])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  // Preload flying Femi animation so button click plays immediately
  useEffect(() => {
    const img = new window.Image()
    img.src = '/images/femi-fly.webp?v=2'

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id))
      timersRef.current = []
    }
  }, [])

  const commitAddToCart = (product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? {
                ...item,
                title: product.title,
                price: product.price,
                priceLabel: product.priceLabel,
                image: product.image,
                quantity: item.quantity + quantity,
              }
            : item
        )
      }
      return [
        ...prev,
        {
          id: product.id,
          title: product.title,
          price: product.price,
          priceLabel: product.priceLabel,
          image: product.image,
          quantity,
        },
      ]
    })
    trackPixelEvent('AddToCart', {
      content_ids: [product.id],
      content_name: product.title,
      content_type: 'product',
      value: product.price * quantity,
      currency: 'PKR',
    })
  }

  const addToCart = (product, quantity = 1, sourceRect = null) => {
    if (!sourceRect) {
      commitAddToCart(product, quantity)
      setDrawerStep('cart')
      setIsOpen(true)
      return
    }

    const cartBtn = document.getElementById('navbar-cart-button')
    const cartRect = cartBtn?.getBoundingClientRect()

    const fromX = sourceRect.left + sourceRect.width / 2
    const fromY = sourceRect.top + sourceRect.height / 2
    const toX = cartRect ? cartRect.left + cartRect.width / 2 : window.innerWidth - 64
    const toY = cartRect ? cartRect.top + cartRect.height / 2 : 24

    const job = {
      id: `fly-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fromX,
      fromY,
      toX,
      toY,
    }

    setFlyingJobs((prev) => [...prev, job])
    window.dispatchEvent(new Event('fem10_flight_started'))

    const timerId = window.setTimeout(() => {
      commitAddToCart(product, quantity)
      window.dispatchEvent(new Event('fem10_cart_landed'))
      setFlyingJobs((prev) => prev.filter((j) => j.id !== job.id))
    }, 2200)
    timersRef.current.push(timerId)
  }

  const buyNow = (product, quantity = 1) => {
    commitAddToCart(product, quantity)
    setDrawerStep('checkout')
    setIsOpen(true)
    trackPixelEvent('InitiateCheckout', {
      content_ids: [product.id],
      num_items: quantity,
      value: product.price * quantity,
      currency: 'PKR',
    })
  }

  const removeFromCart = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  const updateQuantity = (id, quantity) => {
    if (quantity < 1) {
      removeFromCart(id)
      return
    }
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    )
  }

  const clearCart = () => setItems([])

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  )

  const subtotalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  )

  const deliveryFee = items.length > 0 ? DELIVERY_FEE : 0
  const totalPrice = subtotalPrice + deliveryFee

  const closeCart = () => {
    setIsOpen(false)
    // Reset to 'cart' step slightly after closing animation
    setTimeout(() => {
      if (drawerStep === 'success') {
        setDrawerStep('cart')
      }
    }, 300)
  }

  const value = {
    items,
    isOpen,
    drawerStep,
    setDrawerStep,
    lastPlacedOrder,
    setLastPlacedOrder,
    openCart: () => {
      setDrawerStep('cart')
      setIsOpen(true)
    },
    closeCart,
    addToCart,
    buyNow,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalItems,
    subtotalPrice,
    deliveryFee,
    totalPrice,
    flyingJobs,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
