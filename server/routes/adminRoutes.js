import { Router } from 'express'
import { body } from 'express-validator'
import { customers, overview } from '../controllers/adminController.js'
import { createProduct, deleteProduct, listProducts, updateProduct } from '../controllers/productController.js'
import { adminOrders, updateOrderStatus } from '../controllers/orderController.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { validate } from '../utils/validate.js'

const router = Router()
router.use(requireAuth, requireAdmin)
router.get('/overview', overview)
router.get('/products', listProducts)
router.post('/products', [
  body('name').trim().notEmpty().isLength({ max: 180 }),
  body('category').trim().notEmpty().isLength({ max: 80 }),
  body('description').trim().notEmpty().isLength({ max: 4000 }),
  body('price').isFloat({ min: 0 }),
  body('originalPrice').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  body('image').isURL({ protocols: ['http', 'https'] }),
  body('stock').isInt({ min: 0 }),
  validate,
], createProduct)
router.put('/products/:id', [
  body('name').optional().trim().notEmpty().isLength({ max: 180 }),
  body('category').optional().trim().notEmpty().isLength({ max: 80 }),
  body('description').optional().trim().notEmpty().isLength({ max: 4000 }),
  body('price').optional().isFloat({ min: 0 }),
  body('originalPrice').optional().isFloat({ min: 0 }),
  body('image').optional().isURL({ protocols: ['http', 'https'] }),
  body('stock').optional().isInt({ min: 0 }),
  validate,
], updateProduct)
router.delete('/products/:id', deleteProduct)
router.get('/orders', adminOrders)
router.patch('/orders/:id', [body('status').isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled']), validate], updateOrderStatus)
router.get('/customers', customers)
export default router
