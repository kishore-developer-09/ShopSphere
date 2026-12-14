import Product from '../models/Product.js'
import Wishlist from '../models/Wishlist.js'

export async function getWishlist(req, res) {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products')
  res.json({ wishlist: wishlist || { products: [] } })
}

export async function addWishlistItem(req, res) {
  const product = await Product.findOne({ $or: [{ sku: req.body.productId }, ...(String(req.body.productId).match(/^[a-f\d]{24}$/i) ? [{ _id: req.body.productId }] : [])] })
  if (!product) return res.status(404).json({ message: 'We couldn’t find that product.' })
  const wishlist = await Wishlist.findOneAndUpdate(
    { user: req.user._id }, { $addToSet: { products: product._id }, $setOnInsert: { user: req.user._id } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  ).populate('products')
  res.json({ wishlist })
}

export async function removeWishlistItem(req, res) {
  const product = await Product.findOne({ sku: req.params.productId }) || await Product.findById(req.params.productId).catch(() => null)
  if (!product) return res.status(404).json({ message: 'We couldn’t find that product.' })
  const wishlist = await Wishlist.findOneAndUpdate({ user: req.user._id }, { $pull: { products: product._id } }, { new: true }).populate('products')
  res.json({ wishlist: wishlist || { products: [] } })
}
