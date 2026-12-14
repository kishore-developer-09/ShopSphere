import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import api from '../services/api'
import sampleProducts from '../data/products'

const ShopContext = createContext(null)
const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

export function ShopProvider({ children }) {
  const [products, setProducts] = useState(sampleProducts)
  const [cart, setCart] = useState(() => readStorage('shopsphere_cart', []))
  const [wishlist, setWishlist] = useState(() => readStorage('shopsphere_wishlist', []))
  const [user, setUser] = useState(() => readStorage('shopsphere_user', null) || readStorage('shopsphere_session_user', null))
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)

  const notify = useCallback((message) => {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2600)
  }, [])

  useEffect(() => {
    let active = true
    api.get('/products')
      .then(({ data }) => {
        if (!active || !data.products.length) return
        const sampleIds = new Set(sampleProducts.map((product) => product.id))
        const matchingProducts = data.products.filter((product) => sampleIds.has(product.sku) || product.sku?.startsWith('custom-'))
        if (!matchingProducts.length) return
        const remoteBySku = new Map(matchingProducts.filter((product) => sampleIds.has(product.sku)).map((product) => [product.sku, product]))
        const curated = sampleProducts.map((sample) => {
          const remote = remoteBySku.get(sample.id)
          if (!remote) return sample
          const { sku, ...fields } = remote
          return { ...sample, ...fields, id: sku, originalPrice: fields.originalPrice || fields.price }
        })
        const custom = matchingProducts.filter((product) => product.sku?.startsWith('custom-')).map(({ _id, sku, ...product }) => ({
          ...product,
          id: sku || _id,
          originalPrice: product.originalPrice || product.price,
        }))
        setProducts([...curated, ...custom])
      })
      .catch(() => {
        if (active) notify('Showing the sample collection while the ShopSphere API is unavailable.')
      })
    return () => { active = false }
  }, [notify])

  const saveCart = useCallback((next) => {
    setCart(next)
    localStorage.setItem('shopsphere_cart', JSON.stringify(next))
  }, [])

  const storeSession = (data, remember = true) => {
    localStorage.removeItem('shopsphere_token')
    localStorage.removeItem('shopsphere_user')
    sessionStorage.removeItem('shopsphere_token')
    sessionStorage.removeItem('shopsphere_user')
    const storage = remember ? localStorage : sessionStorage
    storage.setItem('shopsphere_token', data.token)
    storage.setItem(remember ? 'shopsphere_user' : 'shopsphere_session_user', JSON.stringify(data.user))
    setUser(data.user)
  }

  const syncGuestData = async () => {
    try {
      const { data: cartData } = await api.get('/cart')
      const serverItems = cartData.cart.items.map(({ product, quantity }) => ({ productId: product.sku || product._id, quantity, product }))
      const mergedItems = [...serverItems]
      for (const guestItem of cart) {
        const existing = mergedItems.find((item) => item.productId === guestItem.productId)
        if (existing) existing.quantity = Math.max(existing.quantity, guestItem.quantity)
        else {
          await api.post('/cart/items', { productId: guestItem.productId, quantity: guestItem.quantity })
          mergedItems.push(guestItem)
        }
      }
      for (const item of mergedItems) {
        if (item.product && item.quantity > (cartData.cart.items.find((entry) => (entry.product.sku || entry.product._id) === item.productId)?.quantity || 0)) {
          await api.patch(`/cart/items/${item.productId}`, { quantity: item.quantity })
        }
      }
      const { data: syncedCart } = await api.get('/cart')
      const nextCart = syncedCart.cart.items.map(({ product, quantity }) => ({ productId: product.sku || product._id, quantity }))
      saveCart(nextCart)

      const { data: wishlistData } = await api.get('/wishlist')
      const serverIds = wishlistData.wishlist.products.map((product) => product.sku || product._id)
      for (const productId of wishlist) {
        if (!serverIds.includes(productId)) await api.post('/wishlist/items', { productId })
      }
      const nextWishlist = [...new Set([...wishlist, ...serverIds])]
      setWishlist(nextWishlist)
      localStorage.setItem('shopsphere_wishlist', JSON.stringify(nextWishlist))
    } catch (error) {
      notify(error.response?.data?.message || 'Your account is ready, but some saved items could not sync.')
    }
  }

  const addToCart = useCallback((product, quantity = 1) => {
    const addedQuantity = Math.min(product.stock, quantity)
    setCart((current) => {
      const item = current.find((entry) => entry.productId === product.id)
      const next = item
        ? current.map((entry) => entry.productId === product.id
          ? { ...entry, quantity: Math.min(product.stock, entry.quantity + addedQuantity) }
          : entry)
        : [...current, { productId: product.id, quantity: addedQuantity }]
      localStorage.setItem('shopsphere_cart', JSON.stringify(next))
      return next
    })
    if (user) api.post('/cart/items', { productId: product.id, quantity: addedQuantity }).catch((error) => notify(error.response?.data?.message || 'Your bag was saved here, but could not sync to your account.'))
    notify(`${product.name} added to your bag`)
  }, [notify, user])

  const updateQuantity = useCallback((productId, quantity) => {
    const next = quantity < 1
      ? cart.filter((entry) => entry.productId !== productId)
      : cart.map((entry) => entry.productId === productId ? { ...entry, quantity } : entry)
    saveCart(next)
    if (user && quantity >= 1) api.patch(`/cart/items/${productId}`, { quantity }).catch((error) => notify(error.response?.data?.message || 'Could not sync this quantity to your account.'))
    if (user && quantity < 1) api.delete(`/cart/items/${productId}`).catch((error) => notify(error.response?.data?.message || 'Could not remove this item from your account bag.'))
  }, [cart, notify, saveCart, user])

  const removeFromCart = useCallback((productId) => {
    saveCart(cart.filter((entry) => entry.productId !== productId))
    if (user) api.delete(`/cart/items/${productId}`).catch((error) => notify(error.response?.data?.message || 'Could not sync this removal to your account.'))
    notify('Item removed from your bag')
  }, [cart, notify, saveCart, user])

  const clearCart = useCallback(() => {
    saveCart([])
    if (user) api.delete('/cart').catch((error) => notify(error.response?.data?.message || 'Your order is complete, but your saved account bag did not clear.'))
  }, [notify, saveCart, user])

  const toggleWishlist = useCallback((productId) => {
    const exists = wishlist.includes(productId)
    const next = exists ? wishlist.filter((id) => id !== productId) : [...wishlist, productId]
    setWishlist(next)
    localStorage.setItem('shopsphere_wishlist', JSON.stringify(next))
    if (user) {
      const request = exists
        ? api.delete(`/wishlist/items/${productId}`)
        : api.post('/wishlist/items', { productId })
      request.catch((error) => notify(error.response?.data?.message || 'Could not sync your wishlist change.'))
    }
    notify(exists ? 'Removed from your wishlist' : 'Saved to your wishlist')
  }, [wishlist, notify, user])

  const login = async (credentials) => {
    const { remember = true, ...loginCredentials } = credentials
    const { data } = await api.post('/auth/login', loginCredentials)
    storeSession(data, remember)
    await syncGuestData()
    return data.user
  }

  const register = async (details) => {
    const { data } = await api.post('/auth/register', details)
    storeSession(data)
    await syncGuestData()
    return data.user
  }

  const logout = () => {
    localStorage.removeItem('shopsphere_token')
    localStorage.removeItem('shopsphere_user')
    sessionStorage.removeItem('shopsphere_token')
    sessionStorage.removeItem('shopsphere_user')
    sessionStorage.removeItem('shopsphere_session_user')
    setUser(null)
    notify('You have been signed out')
  }

  const updateProfile = async (details) => {
    const { data } = await api.patch('/auth/me', details)
    setUser(data.user)
    const storage = sessionStorage.getItem('shopsphere_token') ? sessionStorage : localStorage
    storage.setItem(storage === sessionStorage ? 'shopsphere_session_user' : 'shopsphere_user', JSON.stringify(data.user))
    return data.user
  }

  const cartItems = useMemo(() => cart.map((entry) => ({
    ...entry,
    product: products.find((product) => product.id === entry.productId),
  })).filter((entry) => entry.product), [cart, products])
  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const savings = cartItems.reduce((sum, item) => sum + Math.max(0, item.product.originalPrice - item.product.price) * item.quantity, 0)
  const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 99
  const total = subtotal + shipping

  const value = {
    products, cartItems, cartCount: cartItems.reduce((count, item) => count + item.quantity, 0),
    wishlist, wishlistProducts: products.filter((product) => wishlist.includes(product.id)),
    user, toast, subtotal, savings, shipping, total, addToCart, updateQuantity,
    removeFromCart, clearCart, toggleWishlist, login, register, logout, updateProfile, notify,
  }

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const context = useContext(ShopContext)
  if (!context) throw new Error('useShop must be used within ShopProvider')
  return context
}
