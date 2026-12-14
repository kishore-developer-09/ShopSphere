import Order from '../models/Order.js'
import Product from '../models/Product.js'
import User from '../models/User.js'

const paymentMethods = ['upi', 'card', 'netbanking', 'cod']

export async function createOrder(req, res) {
  const { items, shippingAddress } = req.body
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    return res.status(400).json({ message: 'Your order needs at least one item.' })
  }
  const requiredAddressFields = ['name', 'email', 'phone', 'address', 'city', 'state', 'postalCode']
  if (!shippingAddress || requiredAddressFields.some((field) => !String(shippingAddress[field] || '').trim())) {
    return res.status(400).json({ message: 'Please complete every delivery detail.' })
  }
  const requested = new Map()
  for (const item of items) {
    const quantity = Number(item.quantity)
    if (!item.productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return res.status(400).json({ message: 'One or more order items are invalid.' })
    }
    requested.set(String(item.productId), (requested.get(String(item.productId)) || 0) + quantity)
  }
  const identifiers = [...requested.keys()]
  const products = await Product.find({ $or: [{ sku: { $in: identifiers } }, { _id: { $in: identifiers.filter((id) => /^[a-f\d]{24}$/i.test(id)) } }] })
  const productsByIdentifier = new Map()
  for (const product of products) {
    productsByIdentifier.set(product.sku, product)
    productsByIdentifier.set(String(product._id), product)
  }
  const orderItems = []
  for (const [productId, quantity] of requested) {
    const product = productsByIdentifier.get(productId)
    if (!product) return res.status(400).json({ message: `A product in your bag is no longer available (${productId}).` })
    if (product.stock < quantity) return res.status(400).json({ message: `${product.name} does not have enough stock.` })
    orderItems.push({ product: product._id, productId: product.sku || String(product._id), name: product.name, image: product.image, price: product.price, quantity })
  }
  const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping = subtotal >= 999 ? 0 : 99
  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress: Object.fromEntries(requiredAddressFields.map((field) => [field, String(shippingAddress[field]).trim()])),
    subtotal, shipping, total: subtotal + shipping,
  })
  await User.updateOne({ _id: req.user._id }, { $addToSet: { addresses: order.shippingAddress } })
  res.status(201).json({ order })
}

export async function getOrder(req, res) {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id })
  if (!order) return res.status(404).json({ message: 'We couldn’t find that order.' })
  res.json({ order })
}

export async function getMyOrders(req, res) {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100)
  res.json({ orders })
}

export async function mockPayment(req, res) {
  const { method } = req.body
  if (!paymentMethods.includes(method)) return res.status(400).json({ message: 'Choose a valid payment method.' })
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id })
  if (!order) return res.status(404).json({ message: 'We couldn’t find that order.' })
  if (order.paymentStatus === 'mock_success' || (order.paymentMethod === 'cod' && order.status === 'processing')) {
    return res.json({ order })
  }
  if (order.status === 'cancelled') return res.status(400).json({ message: 'This order has been cancelled.' })
  const reserved = []
  for (const item of order.items) {
    const result = await Product.updateOne(
      { _id: item.product, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
    )
    if (result.modifiedCount !== 1) {
      await Promise.all(reserved.map(({ productId, quantity }) => Product.updateOne({ _id: productId }, { $inc: { stock: quantity } })))
      return res.status(409).json({ message: 'A product in your order just sold out. Please return to your bag.' })
    }
    reserved.push({ productId: item.product, quantity: item.quantity })
  }
  order.paymentMethod = method
  if (method === 'cod') {
    order.paymentStatus = 'pending'
    order.status = 'processing'
  } else {
    // Portfolio mock only: this records a simulated result, not a real charge.
    order.paymentStatus = 'mock_success'
    order.status = 'processing'
  }
  try {
    await order.save()
  } catch (error) {
    await Promise.all(reserved.map(({ productId, quantity }) => Product.updateOne({ _id: productId }, { $inc: { stock: quantity } })))
    throw error
  }
  res.json({ order })
}

export async function adminOrders(req, res) {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(200)
  res.json({ orders })
}

export async function updateOrderStatus(req, res) {
  const allowed = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Choose a valid order status.' })
  const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true })
  if (!order) return res.status(404).json({ message: 'We couldn’t find that order.' })
  res.json({ order })
}
