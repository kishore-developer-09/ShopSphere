import Cart from '../models/Cart.js'
import Product from '../models/Product.js'

export async function getCart(req, res) {
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product')
  res.json({ cart: cart || { items: [] } })
}

export async function addCartItem(req, res) {
  const { productId, quantity = 1 } = req.body
  const amount = Number(quantity)
  if (!Number.isInteger(amount) || amount < 1 || amount > 99) return res.status(400).json({ message: 'Quantity must be between 1 and 99.' })
  const product = await Product.findOne({ $or: [{ sku: productId }, ...(String(productId).match(/^[a-f\d]{24}$/i) ? [{ _id: productId }] : [])] })
  if (!product) return res.status(404).json({ message: 'We couldn’t find that product.' })
  if (product.stock < amount) return res.status(400).json({ message: 'There isn’t enough stock for that quantity.' })
  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id, 'items.product': product._id },
    { $inc: { 'items.$.quantity': amount } },
    { new: true },
  )
  if (cart) return res.json({ cart: await cart.populate('items.product') })
  const updated = await Cart.findOneAndUpdate(
    { user: req.user._id },
    { $setOnInsert: { user: req.user._id }, $push: { items: { product: product._id, quantity: amount } } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  )
  res.status(200).json({ cart: await updated.populate('items.product') })
}

export async function updateCartItem(req, res) {
  const quantity = Number(req.body.quantity)
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return res.status(400).json({ message: 'Quantity must be between 1 and 99.' })
  const product = await Product.findOne({ $or: [{ sku: req.params.productId }, ...(String(req.params.productId).match(/^[a-f\d]{24}$/i) ? [{ _id: req.params.productId }] : [])] })
  if (!product || product.stock < quantity) return res.status(400).json({ message: 'The requested quantity is not available.' })
  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id, 'items.product': product._id },
    { $set: { 'items.$.quantity': quantity } }, { new: true },
  ).populate('items.product')
  if (!cart) return res.status(404).json({ message: 'That item isn’t in your cart.' })
  res.json({ cart })
}

export async function removeCartItem(req, res) {
  const product = await Product.findOne({ sku: req.params.productId }) || await Product.findById(req.params.productId).catch(() => null)
  if (!product) return res.status(404).json({ message: 'We couldn’t find that product.' })
  const cart = await Cart.findOneAndUpdate({ user: req.user._id }, { $pull: { items: { product: product._id } } }, { new: true }).populate('items.product')
  res.json({ cart: cart || { items: [] } })
}

export async function clearCart(req, res) {
  const cart = await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } }, { new: true })
  res.json({ cart: cart || { items: [] } })
}
