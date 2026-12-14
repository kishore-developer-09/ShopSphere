import Order from '../models/Order.js'
import Product from '../models/Product.js'
import User from '../models/User.js'

export async function overview(req, res) {
  const [customers, products, orders, revenue, categoryStats] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([{ $match: { paymentStatus: 'mock_success' } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
  ])
  res.json({ overview: { customers, products, orders, revenue: revenue[0]?.total || 0, categoryStats } })
}

export async function customers(req, res) {
  const list = await User.find({ role: 'customer' }).select('name email phone createdAt').sort({ createdAt: -1 }).limit(200)
  res.json({ customers: list })
}
