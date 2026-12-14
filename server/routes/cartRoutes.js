import { Router } from 'express'
import { body } from 'express-validator'
import { addCartItem, clearCart, getCart, removeCartItem, updateCartItem } from '../controllers/cartController.js'
import { requireAuth } from '../middleware/auth.js'
import { validate } from '../utils/validate.js'

const router = Router()
router.use(requireAuth)
router.get('/', getCart)
router.delete('/', clearCart)
router.post('/items', [body('productId').notEmpty(), body('quantity').optional().isInt({ min: 1, max: 99 }), validate], addCartItem)
router.patch('/items/:productId', [body('quantity').isInt({ min: 1, max: 99 }), validate], updateCartItem)
router.delete('/items/:productId', removeCartItem)
export default router
