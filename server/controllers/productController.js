import Product from '../models/Product.js'
import { randomUUID } from 'node:crypto'

export async function listProducts(req, res) {
  const filter = { sku: { $exists: true } }
  for (const bound of ['min', 'max']) {
    if (req.query[bound] !== undefined && (!Number.isFinite(Number(req.query[bound])) || Number(req.query[bound]) < 0)) {
      return res.status(400).json({ message: `The ${bound} price must be a non-negative number.` })
    }
  }
  if (req.query.category) filter.category = req.query.category
  if (req.query.min || req.query.max) filter.price = {}
  if (req.query.min) filter.price.$gte = Math.max(0, Number(req.query.min))
  if (req.query.max) filter.price.$lte = Math.max(0, Number(req.query.max))
  if (req.query.search) filter.$text = { $search: String(req.query.search).slice(0, 100) }
  const sortBy = {
    newest: { createdAt: -1 }, popular: { reviews: -1, rating: -1 },
    'price-low': { price: 1 }, 'price-high': { price: -1 },
  }[req.query.sort] || { createdAt: -1 }
  const products = await Product.find(filter).sort(sortBy).limit(100)
  res.json({ products })
}

export async function getProduct(req, res) {
  const product = await Product.findOne({ $or: [{ sku: req.params.id }, ...(req.params.id.match(/^[a-f\d]{24}$/i) ? [{ _id: req.params.id }] : [])] })
  if (!product) return res.status(404).json({ message: 'We couldn’t find that product.' })
  res.json({ product })
}

export async function createProduct(req, res) {
  const product = await Product.create({
    ...req.body,
    sku: `custom-${randomUUID()}`,
    price: Number(req.body.price),
    originalPrice: Number(req.body.originalPrice || req.body.price),
    stock: Number(req.body.stock),
  })
  res.status(201).json({ product })
}

export async function updateProduct(req, res) {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
  if (!product) return res.status(404).json({ message: 'We couldn’t find that product.' })
  res.json({ product })
}

export async function deleteProduct(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id)
  if (!product) return res.status(404).json({ message: 'We couldn’t find that product.' })
  res.json({ message: 'Product removed.' })
}
