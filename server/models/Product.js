import mongoose from 'mongoose'

const productSchema = new mongoose.Schema({
  sku: { type: String, unique: true, sparse: true, trim: true },
  name: { type: String, required: true, trim: true, maxlength: 180 },
  category: { type: String, required: true, trim: true, maxlength: 80, index: true },
  description: { type: String, required: true, maxlength: 4000 },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, min: 0 },
  image: { type: String, required: true },
  rating: { type: Number, min: 0, max: 5, default: 0 },
  reviews: { type: Number, min: 0, default: 0 },
  stock: { type: Number, min: 0, default: 0 },
  isNew: { type: Boolean, default: false },
}, { timestamps: true })

productSchema.index({ name: 'text', description: 'text', category: 'text' })

export default mongoose.model('Product', productSchema)
