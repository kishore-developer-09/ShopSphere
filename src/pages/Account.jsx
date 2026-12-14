import { useEffect, useState } from 'react'
import { ArrowRight, Box, LogOut, MapPin, PackageCheck, UserRound } from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useShop } from '../context/ShopContext'
import api from '../services/api'

export default function Account() {
  const { user, logout, notify, updateProfile } = useShop()
  const [orders, setOrders] = useState([])
  const [addresses, setAddresses] = useState(user?.addresses || [])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [addressError, setAddressError] = useState('')
  const [editing, setEditing] = useState(false)
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' })
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/orders/mine')
      .then(({ data }) => setOrders(data.orders))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Order history is temporarily unavailable.'))
      .finally(() => setLoading(false))
    api.get('/auth/me')
      .then(({ data }) => setAddresses(data.user.addresses || []))
      .catch((requestError) => setAddressError(requestError.response?.data?.message || 'Saved delivery details are temporarily unavailable.'))
  }, [])

  const signOut = () => {
    logout()
    navigate('/')
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await updateProfile(profile)
      setEditing(false)
      notify('Your details are up to date.')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We couldn’t update your details.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="page-width account-page">
      <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>My account</span></div>
      <div className="account-heading">
        <div><p className="eyebrow">YOUR LITTLE CORNER</p><h1>Hello, {user?.name?.split(' ')[0] || 'there'}.</h1><p>All your ShopSphere things, in one place.</p></div>
        <div className="account-heading-actions">
          <button className="outline-button" onClick={() => setEditing(!editing)}><UserRound size={16} /> {editing ? 'Cancel edit' : 'Edit details'}</button>
          <button className="outline-button" onClick={signOut}><LogOut size={16} /> Sign out</button>
        </div>
      </div>
      {editing && <form className="profile-edit-form" onSubmit={saveProfile}>
        <label>Full name<input minLength="2" required value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} /></label>
        <label>Phone number<input type="tel" value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} /></label>
        <button className="button button-dark" disabled={saving}>{saving ? 'Saving…' : 'Save details'}</button>
      </form>}
      {error && <p className="form-error">{error}</p>}
      <div className="account-summary-cards">
        <div><span className="account-card-icon"><UserRound size={18} /></span><p>Your details</p><strong>{user?.name}</strong><small>{user?.email}</small></div>
        <div><span className="account-card-icon"><PackageCheck size={18} /></span><p>Your orders</p><strong>{orders.length} orders</strong><small>Your purchases, all together</small></div>
        <div><span className="account-card-icon"><MapPin size={18} /></span><p>Delivery</p><strong>{addresses.length} saved {addresses.length === 1 ? 'address' : 'addresses'}</strong><small>Reused at your next checkout</small></div>
      </div>
      <section className="saved-addresses">
        <div className="section-heading"><div><p className="eyebrow">READY WHEN YOU ARE</p><h2>Saved addresses.</h2></div></div>
        {addressError && <p className="form-error">{addressError}</p>}
        {addresses.length ? <div className="saved-address-grid">{addresses.map((address) => <article className="saved-address-card" key={address._id || `${address.address}-${address.postalCode}`}><MapPin size={17} /><div><strong>{address.name}</strong><p>{address.address}<br />{address.city}, {address.state} {address.postalCode}</p><small>{address.phone}</small></div></article>)}</div> : !addressError && <p className="address-empty">Your delivery address will be saved here after your first order.</p>}
      </section>
      <section className="account-orders">
        <div className="section-heading"><div><p className="eyebrow">THE GOOD THINGS YOU’VE FOUND</p><h2>Order history.</h2></div><Link className="text-link" to="/products">Find something new <ArrowRight size={16} /></Link></div>
        {loading ? <div className="loading-inline"><span className="loading-spinner" /> Loading your orders…</div>
          : error ? null
            : orders.length ? <div className="orders-list">{orders.map((order) => <Link className="order-card" key={order._id} to={`/order-success/${order._id}`}><div className="order-card-icon"><Box size={19} /></div><div><strong>Order #{order._id.slice(-8).toUpperCase()}</strong><small>{new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })} · {(order.items || []).length} items</small></div><span className={`order-status status-${order.status}`}>{order.status}</span><strong>₹{Number(order.total || 0).toLocaleString('en-IN')}</strong><ArrowRight size={16} /></Link>)}</div>
              : <div className="account-empty"><p>No orders to see here just yet.</p><Link className="text-link" to="/products">Let’s change that <ArrowRight size={15} /></Link></div>}
      </section>
    </main>
  )
}

export function OrderSuccess() {
  const { orderId } = useParams()
  const { state } = useLocation()
  const [order, setOrder] = useState(state?.order || null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!order) api.get(`/orders/${orderId}`)
      .then(({ data }) => setOrder(data.order))
      .catch((requestError) => setError(requestError.response?.data?.message || 'We couldn’t find this order.'))
  }, [orderId, order])

  if (!order && !error) return <main className="page-width loading-page"><span className="loading-spinner" /><p>Finding your order…</p></main>
  if (!order) return <main className="page-width empty-state"><h1>Order not found.</h1><p>{error}</p><Link className="button button-dark" to="/account">Go to my account</Link></main>
  const address = order.shippingAddress || {}

  return (
    <main className="page-width success-page">
      <div className="success-check"><PackageCheck size={33} /></div>
      <p className="eyebrow">A VERY GOOD THING JUST HAPPENED</p>
      <h1>Your order is on its way.</h1>
      <p className="success-copy">Thanks for finding something with us. We’ll take good care of it from here.</p>
      <div className="success-order-ref">ORDER REFERENCE <strong>#{order._id.slice(-8).toUpperCase()}</strong></div>
      <div className="success-details">
        <section><h2>Your finds</h2>{(order.items || []).map((item) => <div className="success-item" key={item.productId || item._id}><span>{item.name || item.product?.name} <small>× {item.quantity}</small></span><strong>₹{Number(item.price || item.product?.price || 0).toLocaleString('en-IN')}</strong></div>)}<div className="success-item success-total"><span>Total payable</span><strong>₹{Number(order.total || 0).toLocaleString('en-IN')}</strong></div></section>
        <section><h2>Delivery details</h2><p>{address.name}<br />{address.address}<br />{address.city}, {address.state} {address.postalCode}<br />{address.phone}</p><div className="estimated-delivery"><span>✳</span><div><strong>Estimated delivery</strong><small>Within 3–5 business days</small></div></div></section>
      </div>
      <p className="mock-order-note">Payment status: <strong>{order.paymentStatus || 'confirmed'}</strong> · {order.paymentMethod || 'mock payment'} (safe portfolio demo)</p>
      <div className="success-actions"><Link className="button button-dark" to="/products">Keep exploring <ArrowRight size={16} /></Link><Link className="text-link" to="/account">View your orders</Link></div>
    </main>
  )
}
