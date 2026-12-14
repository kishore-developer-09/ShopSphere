import { useCallback, useEffect, useState } from 'react'
import { BarChart3, Box, CircleDollarSign, PackageCheck, Plus, ShoppingBag, Trash2, Users } from 'lucide-react'
import api from '../services/api'

const blankProduct = { name: '', category: 'Electronics', price: '', originalPrice: '', image: '', description: '', stock: '' }

export default function Admin() {
  const [overview, setOverview] = useState(null)
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState([])
  const [tab, setTab] = useState('overview')
  const [form, setForm] = useState(blankProduct)
  const [editing, setEditing] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchDashboard = useCallback(async () => {
    const [overviewResponse, productResponse, orderResponse, customerResponse] = await Promise.all([
      api.get('/admin/overview'),
      api.get('/admin/products'),
      api.get('/admin/orders'),
      api.get('/admin/customers'),
    ])
    return {
      overview: overviewResponse.data.overview,
      products: productResponse.data.products,
      orders: orderResponse.data.orders,
      customers: customerResponse.data.customers,
    }
  }, [])

  const load = async () => {
    setError('')
    try {
      const dashboard = await fetchDashboard()
      setOverview(dashboard.overview)
      setProducts(dashboard.products)
      setOrders(dashboard.orders)
      setCustomers(dashboard.customers)
      setMessage('')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Admin data is unavailable. Check your admin access and API connection.')
    }
  }

  useEffect(() => {
    let active = true
    fetchDashboard()
      .then((dashboard) => {
        if (!active) return
        setOverview(dashboard.overview)
        setProducts(dashboard.products)
        setOrders(dashboard.orders)
        setCustomers(dashboard.customers)
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'Admin data is unavailable. Check your admin access and API connection.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [fetchDashboard])

  const saveProduct = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      if (editing) await api.put(`/admin/products/${editing}`, form)
      else await api.post('/admin/products', form)
      setMessage(editing ? 'Product updated.' : 'Product added.')
      setForm(blankProduct)
      setEditing('')
      await load()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not save product.')
    }
  }

  const editProduct = (product) => {
    setEditing(product._id)
    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      originalPrice: product.originalPrice || product.price,
      image: product.image,
      description: product.description,
      stock: product.stock,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const deleteProduct = async (id) => {
    if (!window.confirm('Remove this product from the catalogue?')) return
    try {
      await api.delete(`/admin/products/${id}`)
      await load()
      setMessage('Product removed.')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not remove product.')
    }
  }

  const updateOrder = async (id, status) => {
    try {
      await api.patch(`/admin/orders/${id}`, { status })
      setOrders((current) => current.map((order) => order._id === id ? { ...order, status } : order))
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not update order.')
    }
  }

  const metrics = [
    { label: 'Total revenue', value: `₹${Number(overview?.revenue || 0).toLocaleString('en-IN')}`, icon: CircleDollarSign, color: 'blue' },
    { label: 'Orders', value: overview?.orders || 0, icon: ShoppingBag, color: 'violet' },
    { label: 'Customers', value: overview?.customers || 0, icon: Users, color: 'peach' },
    { label: 'Products', value: overview?.products || products.length, icon: Box, color: 'mint' },
  ]

  return (
    <main className="admin-page">
      <div className="admin-topbar">
        <div><p className="eyebrow">SHOPSPHERE CONTROL ROOM</p><h1>A good day to grow.</h1></div>
        <span className="admin-role"><span /> Admin workspace</span>
      </div>
      <div className="admin-tabs">
        {['overview', 'products', 'orders', 'customers'].map((value) => <button key={value} className={tab === value ? 'admin-tab-active' : ''} onClick={() => setTab(value)}>{value[0].toUpperCase() + value.slice(1)}</button>)}
      </div>
      {error && <p className="form-error admin-message">{error}</p>}
      {message && <p className="admin-success">{message}</p>}
      {loading ? <div className="loading-inline"><span className="loading-spinner" /> Loading dashboard…</div> : (
        <>
          {tab === 'overview' && (
            <section>
              <div className="admin-metrics">
                {metrics.map(({ label, value, icon: Icon, color }) => <article className="admin-metric" key={label}><span className={`metric-icon metric-${color}`}><Icon size={20} /></span><small>{label}</small><strong>{value}</strong></article>)}
              </div>
              <div className="admin-lower-grid">
                <section className="admin-panel">
                  <div className="admin-panel-heading"><div><p className="eyebrow">ORDER ACTIVITY</p><h2>Recent orders</h2></div><PackageCheck size={19} /></div>
                  {orders.slice(0, 5).map((order) => <div className="admin-recent-order" key={order._id}><span>#{order._id.slice(-7).toUpperCase()}</span><strong>₹{Number(order.total || 0).toLocaleString('en-IN')}</strong><small>{order.status}</small></div>)}
                  {orders.length === 0 && <p className="admin-empty">New orders will show up here.</p>}
                </section>
                <section className="admin-panel">
                  <div className="admin-panel-heading"><div><p className="eyebrow">CATALOGUE HEALTH</p><h2>Products by category</h2></div><BarChart3 size={19} /></div>
                  {(overview?.categoryStats || []).map((item) => <div className="category-stat" key={item._id}><div><span>{item._id}</span><strong>{item.count}</strong></div><div className="stat-track"><i style={{ width: `${Math.min(100, item.count / Math.max(overview?.products || 1, 1) * 100)}%` }} /></div></div>)}
                </section>
              </div>
            </section>
          )}
          {tab === 'products' && (
            <section className="admin-products">
              <div className="admin-panel admin-product-form">
                <div className="admin-panel-heading"><div><p className="eyebrow">CATALOGUE</p><h2>{editing ? 'Edit this find' : 'Add a product'}</h2></div><Plus size={19} /></div>
                <form onSubmit={saveProduct}>
                  <div className="form-two-col">
                    <label>Product name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
                    <label>Category<input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} required /></label>
                    <label>Price (₹)<input type="number" min="0" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required /></label>
                    <label>Original price (₹)<input type="number" min="0" value={form.originalPrice} onChange={(event) => setForm({ ...form, originalPrice: event.target.value })} /></label>
                    <label>Stock<input type="number" min="0" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} required /></label>
                    <label>Image URL<input type="url" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} required /></label>
                  </div>
                  <label>Description<textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required rows="3" /></label>
                  <div className="admin-form-actions"><button className="button button-dark">{editing ? 'Save changes' : 'Add product'}</button>{editing && <button type="button" className="outline-button" onClick={() => { setEditing(''); setForm(blankProduct) }}>Cancel</button>}</div>
                </form>
              </div>
              <section className="admin-panel admin-table-panel">
                <h2>Product catalogue <small>{products.length} items</small></h2>
                <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead><tbody>
                  {products.map((product) => <tr key={product._id}><td><div className="admin-product-cell"><img src={product.image} alt="" /><span>{product.name}</span></div></td><td>{product.category}</td><td>₹{Number(product.price).toLocaleString('en-IN')}</td><td>{product.stock}</td><td><button className="table-action" onClick={() => editProduct(product)}>Edit</button><button className="table-action table-delete" onClick={() => deleteProduct(product._id)} aria-label={`Delete ${product.name}`}><Trash2 size={15} /></button></td></tr>)}
                </tbody></table></div>
              </section>
            </section>
          )}
          {tab === 'orders' && (
            <section className="admin-panel admin-table-panel">
              <div className="admin-panel-heading"><div><p className="eyebrow">FULFILMENT</p><h2>All orders</h2></div><PackageCheck size={19} /></div>
              <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>
                {orders.map((order) => <tr key={order._id}><td>#{order._id.slice(-8).toUpperCase()}<small>{new Date(order.createdAt).toLocaleDateString('en-IN')}</small></td><td>{order.user?.name || 'Customer'}</td><td>₹{Number(order.total || 0).toLocaleString('en-IN')}</td><td>{order.paymentStatus || 'pending'}</td><td><select className="order-status-select" value={order.status} onChange={(event) => updateOrder(order._id, event.target.value)}><option value="pending">Pending</option><option value="processing">Processing</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option></select></td></tr>)}
              </tbody></table></div>
            </section>
          )}
          {tab === 'customers' && (
            <section className="admin-panel admin-table-panel">
              <div className="admin-panel-heading"><div><p className="eyebrow">YOUR COMMUNITY</p><h2>Customers</h2></div><Users size={19} /></div>
              <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th></tr></thead><tbody>
                {customers.map((customer) => <tr key={customer._id}><td>{customer.name}</td><td>{customer.email}</td><td>{customer.phone || '—'}</td><td>{new Date(customer.createdAt).toLocaleDateString('en-IN')}</td></tr>)}
              </tbody></table></div>
            </section>
          )}
        </>
      )}
    </main>
  )
}
