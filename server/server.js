import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { connectDatabase } from './config/db.js'
import { errorHandler, notFound } from './middleware/errors.js'
import authRoutes from './routes/authRoutes.js'
import productRoutes from './routes/productRoutes.js'
import cartRoutes from './routes/cartRoutes.js'
import wishlistRoutes from './routes/wishlistRoutes.js'
import orderRoutes from './routes/orderRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import { seedSampleProducts } from './utils/seedProducts.js'

const app = express()
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((origin) => origin.trim())

app.disable('x-powered-by')
app.use(cors({ origin: allowedOrigins, credentials: true }))
app.use(express.json({ limit: '1mb' }))
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'ShopSphere API' }))
app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/cart', cartRoutes)
app.use('/api/wishlist', wishlistRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/admin', adminRoutes)
app.use(notFound)
app.use(errorHandler)

const port = Number(process.env.PORT || 5000)
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('ShopSphere API startup failed: JWT_SECRET must contain at least 32 characters')
  process.exitCode = 1
} else {
connectDatabase()
  .then(seedSampleProducts)
  .then(() => app.listen(port, () => console.log(`ShopSphere API listening on http://localhost:${port}`)))
  .catch((error) => {
    console.error('ShopSphere API startup failed:', error.message)
    process.exitCode = 1
  })
}

export default app
