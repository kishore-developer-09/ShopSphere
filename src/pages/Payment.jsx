import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, CreditCard, Landmark, Smartphone, WalletCards } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useShop } from '../context/ShopContext'
import api from '../services/api'

const methods = [
  { id: 'upi', name: 'UPI', detail: 'Google Pay, PhonePe, Paytm', icon: Smartphone },
  { id: 'card', name: 'Credit or debit card', detail: 'Visa, Mastercard, RuPay', icon: CreditCard },
  { id: 'netbanking', name: 'Net banking', detail: 'All major banks', icon: Landmark },
  { id: 'cod', name: 'Cash on delivery', detail: 'Pay when your order arrives', icon: WalletCards },
]

export default function Payment() {
  const { orderId } = useParams()
  const { clearCart } = useShop()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [method, setMethod] = useState('upi')
  const [upiId, setUpiId] = useState('')
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvv: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get(`/orders/${orderId}`)
      .then(({ data }) => setOrder(data.order))
      .catch((requestError) => setError(requestError.response?.data?.message || 'We couldn’t load this order. Please return to checkout.'))
  }, [orderId])

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (method === 'upi' && !/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) return setError('Enter a valid UPI ID, for example name@bank.')
    if (method === 'card' && (!card.name.trim() || card.number.replace(/\D/g, '').length < 12 || !/^\d{2}\/\d{2}$/.test(card.expiry) || card.cvv.length < 3)) {
      return setError('Check the card details and try again. This demo will not charge the card.')
    }
    setLoading(true)
    try {
      const { data } = await api.post(`/orders/${orderId}/mock-payment`, { method })
      clearCart()
      navigate(`/order-success/${data.order._id}`, { state: { order: data.order }, replace: true })
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We couldn’t complete the mock payment. Please try again.')
    } finally { setLoading(false) }
  }

  if (!order && !error) return <main className="page-width loading-page"><span className="loading-spinner" /><p>Getting your order ready…</p></main>
  return <main className="page-width payment-page"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to="/cart">Your bag</Link><span>/</span><span>Payment</span></div><div className="checkout-progress"><span className="progress-done"><b>✓</b> Bag</span><i /><span className="progress-done"><b>✓</b> Delivery</span><i /><span className="progress-current"><b>3</b> Payment</span></div><div className="checkout-heading"><p className="eyebrow">ONE LAST THING</p><h1>How would you like to pay?</h1><p>This portfolio checkout uses a safe mock flow. No real payment will be taken.</p></div>{error && !order && <div className="form-error payment-error">{error}<Link to="/checkout">Return to checkout</Link></div>}{order && <div className="payment-layout"><form className="payment-methods" onSubmit={submit}><h2>Choose a payment method</h2>{methods.map(({ id, name, detail, icon: Icon }) => <label className={`payment-option ${method === id ? 'payment-option-active' : ''}`} key={id}><input type="radio" name="payment" value={id} checked={method === id} onChange={() => { setMethod(id); setError('') }} /><span className="payment-option-icon"><Icon size={20} /></span><span className="payment-option-copy"><strong>{name}</strong><small>{detail}</small></span><span className="payment-radio" /></label>)}{method === 'upi' && <label className="payment-field">UPI ID<input value={upiId} onChange={(event) => setUpiId(event.target.value)} placeholder="yourname@bank" required /></label>}{method === 'card' && <div className="card-fields"><label>Cardholder name<input autoComplete="cc-name" value={card.name} onChange={(event) => setCard({ ...card, name: event.target.value })} required /></label><label>Card number<input inputMode="numeric" autoComplete="cc-number" maxLength="19" value={card.number} onChange={(event) => setCard({ ...card, number: event.target.value.replace(/[^\d ]/g, '').slice(0, 19) })} placeholder="0000 0000 0000 0000" required /></label><div className="form-two-col"><label>Expiry<input autoComplete="cc-exp" placeholder="MM/YY" maxLength="5" value={card.expiry} onChange={(event) => setCard({ ...card, expiry: event.target.value })} required /></label><label>CVV<input type="password" inputMode="numeric" autoComplete="cc-csc" maxLength="4" value={card.cvv} onChange={(event) => setCard({ ...card, cvv: event.target.value.replace(/\D/g, '') })} required /></label></div><p className="sensitive-note">Demo only: card details are used for validation in this page and are never sent to or stored by the server.</p></div>}{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-dark payment-submit" disabled={loading}>{loading ? 'Running safe mock payment…' : <>Pay ₹{Number(order.total || order.totalAmount || 0).toLocaleString('en-IN')} <ArrowRight size={17} /></>}</button><p className="mock-disclaimer"><CheckCircle2 size={15} /> Safe mock checkout. No real money is charged.</p></form><aside className="payment-summary"><h2>Order summary</h2>{(order.items || []).map((item) => <div className="payment-summary-item" key={item.productId || item._id}><span>{item.name || item.product?.name} <small>× {item.quantity}</small></span><strong>₹{Number(item.price || item.product?.price || 0).toLocaleString('en-IN')}</strong></div>)}<div className="summary-total"><strong>Total payable</strong><strong>₹{Number(order.total || order.totalAmount || 0).toLocaleString('en-IN')}</strong></div><Link className="back-link" to="/checkout"><ArrowLeft size={15} /> Back to delivery details</Link></aside></div>}</main>
}
