import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useShop } from '../context/ShopContext'
import api from '../services/api'
import ProductCard from '../components/ProductCard'

function Summary({ button, onClick, disabled }) {
  const { subtotal, savings, shipping, total, cartCount } = useShop()
  return <aside className="order-summary"><h2>Your little total</h2><div className="summary-row"><span>Subtotal <small>({cartCount} {cartCount === 1 ? 'item' : 'items'})</small></span><span>₹{subtotal.toLocaleString('en-IN')}</span></div><div className="summary-row"><span>Delivery</span><span>{shipping === 0 ? <b className="free-label">On us</b> : `₹${shipping}`}</span></div>{savings > 0 && <div className="summary-row savings-row"><span>You’re saving</span><span>− ₹{savings.toLocaleString('en-IN')}</span></div>}<div className="summary-total"><strong>Total</strong><strong>₹{total.toLocaleString('en-IN')}</strong></div><p className="tax-note">Inclusive of all applicable taxes.</p>{button && <button className="button button-dark summary-button" disabled={disabled} onClick={onClick}>{button} <ArrowRight size={17} /></button>}<div className="summary-secure"><ShieldCheck size={16} /><span>Safe, secure checkout</span></div></aside>
}

export function Cart() {
  const { cartItems, cartCount, subtotal, updateQuantity, removeFromCart } = useShop()
  const navigate = useNavigate()
  if (!cartItems.length) return <main className="page-width empty-cart"><div className="empty-cart-icon"><ShoppingBag size={30} /></div><p className="eyebrow">YOUR BAG IS TAKING A BREATHER</p><h1>Nothing in here.<br /><em>Yet.</em></h1><p>All good finds start somewhere. Have a look around.</p><Link className="button button-dark" to="/products">Find your something <ArrowRight size={16} /></Link><Link className="text-link empty-secondary" to="/wishlist">Visit your wishlist</Link></main>
  return <main className="page-width cart-page"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>Your bag</span></div><div className="page-title-row"><div><p className="eyebrow">THE GOOD STUFF, ALL IN ONE PLACE</p><h1>Your bag <span>({cartCount})</span></h1></div><Link className="text-link" to="/products"><ArrowLeft size={16} /> Keep looking</Link></div><div className="cart-layout"><section className="cart-items"><div className="cart-list-heading"><span>Find</span><span>Quantity</span><span>Total</span></div>{cartItems.map(({ product, quantity }) => <article className="cart-item" key={product.id}><Link to={`/products/${product.id}`} className="cart-item-image"><img src={product.image} alt={product.name} /></Link><div className="cart-item-info"><p className="product-category">{product.category}</p><Link to={`/products/${product.id}`}>{product.name}</Link><strong>₹{product.price.toLocaleString('en-IN')}</strong><button className="remove-item" onClick={() => removeFromCart(product.id)}><Trash2 size={14} /> Remove</button></div><div className="quantity-control"><button aria-label="Decrease quantity" onClick={() => updateQuantity(product.id, quantity - 1)}><Minus size={14} /></button><span>{quantity}</span><button aria-label="Increase quantity" disabled={quantity >= product.stock} onClick={() => updateQuantity(product.id, quantity + 1)}><Plus size={14} /></button></div><strong className="cart-line-total">₹{(product.price * quantity).toLocaleString('en-IN')}</strong></article>)}<div className="delivery-progress"><div className="delivery-check"><Check size={15} /></div><div><strong>{subtotal >= 999 ? 'You’ve unlocked free delivery!' : `Add ₹${(999 - subtotal).toLocaleString('en-IN')} more for free delivery`}</strong><p>{subtotal >= 999 ? 'Your good finds are on their way, delivery is on us.' : 'Just a little more and we’ll take care of delivery.'}</p></div></div></section><Summary button="Proceed to checkout" onClick={() => navigate('/checkout')} /></div></main>
}

export function Wishlist() {
  const { wishlistProducts } = useShop()
  return <main className="page-width wishlist-page"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>Your wishlist</span></div><div className="catalog-heading"><div><p className="eyebrow">THINGS YOU’VE HAD YOUR EYE ON</p><h1>Your wishlist.</h1><p>A little collection of things you might love.</p></div></div>{wishlistProducts.length ? <div className="product-grid">{wishlistProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : <div className="empty-state"><div className="empty-cart-icon">♡</div><h2>A little space for your favourites.</h2><p>Tap the heart on anything you love and it’ll be waiting right here.</p><Link className="button button-dark" to="/products">Find something lovely <ArrowRight size={16} /></Link></div>}</main>
}

export function Checkout() {
  const { cartItems, user } = useShop()
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', city: '', state: '', postalCode: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  useEffect(() => {
    api.get('/auth/me').then(({ data }) => {
      const saved = data.user.addresses?.[0]
      if (saved) setForm((current) => current.name ? current : {
        name: saved.name,
        email: saved.email || user?.email || '',
        phone: saved.phone,
        address: saved.address,
        city: saved.city,
        state: saved.state,
        postalCode: saved.postalCode,
      })
    }).catch((requestError) => {
      setError(requestError.response?.data?.message || 'We could not load your saved delivery details.')
    })
  }, [user?.email])
  if (!cartItems.length) return <main className="page-width empty-state checkout-empty"><h1>Your bag is waiting.</h1><p>Add a little something before heading to checkout.</p><Link className="button button-dark" to="/products">Explore the shop</Link></main>
  const update = (key) => (event) => setForm({ ...form, [key]: event.target.value })
  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/orders', { shippingAddress: form, items: cartItems.map(({ product, quantity }) => ({ productId: product.id, quantity })) })
      navigate(`/payment/${data.order._id}`, { state: { order: data.order } })
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We couldn’t start checkout. Please try again.')
    } finally { setLoading(false) }
  }
  return <main className="page-width checkout-page"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to="/cart">Your bag</Link><span>/</span><span>Checkout</span></div><div className="checkout-progress"><span className="progress-done"><b>1</b> Bag</span><i /><span className="progress-current"><b>2</b> Delivery</span><i /><span><b>3</b> Payment</span></div><div className="checkout-heading"><p className="eyebrow">ALMOST THERE</p><h1>Where should we send the good stuff?</h1><p>Your details are only used to get your order safely to you.</p></div><div className="checkout-layout"><form className="checkout-form" onSubmit={submit}><h2>Contact details</h2><div className="form-two-col"><label>Full name<input value={form.name} onChange={update('name')} autoComplete="name" required /></label><label>Email address<input type="email" value={form.email} onChange={update('email')} autoComplete="email" required /></label></div><label>Phone number<input type="tel" value={form.phone} onChange={update('phone')} autoComplete="tel" minLength="10" required /></label><h2 className="shipping-heading">Delivery address</h2><label>Street address<input value={form.address} onChange={update('address')} autoComplete="street-address" required /></label><div className="form-two-col"><label>City<input value={form.city} onChange={update('city')} autoComplete="address-level2" required /></label><label>State<input value={form.state} onChange={update('state')} autoComplete="address-level1" required /></label></div><label>PIN code<input value={form.postalCode} onChange={update('postalCode')} inputMode="numeric" pattern="[0-9]{6}" maxLength="6" autoComplete="postal-code" placeholder="6-digit PIN code" required /></label>{error && <p className="form-error">{error}</p>}<button className="button button-dark checkout-submit" disabled={loading}>{loading ? 'Preparing your order…' : <>Continue to payment <ArrowRight size={17} /></>}</button><p className="checkout-safe"><ShieldCheck size={15} /> Your payment details are never stored by ShopSphere.</p></form><Summary /></div></main>
}
