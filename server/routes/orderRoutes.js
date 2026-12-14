import { Router } from 'express'
import { body } from 'express-validator'
import { adminOrders, createOrder, getMyOrders, getOrder, mockPayment, updateOrderStatus } from '../controllers/orderController.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { validate } from '../utils/validate.js'

const router = Router()
router.use(requireAuth)
router.post('/', createOrder)
router.get('/mine', getMyOrders)
router.get('/:id', getOrder)
router.post('/:id/mock-payment', [body('method').isIn(['upi', 'card', 'netbanking', 'cod']), validate], mockPayment)
router.get('/admin/all', requireAdmin, adminOrders)
router.patch('/admin/:id', requireAdmin, [body('status').isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled']), validate], updateOrderStatus)
export default router
