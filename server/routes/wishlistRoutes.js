import { Router } from 'express'
import { body } from 'express-validator'
import { addWishlistItem, getWishlist, removeWishlistItem } from '../controllers/wishlistController.js'
import { requireAuth } from '../middleware/auth.js'
import { validate } from '../utils/validate.js'

const router = Router()
router.use(requireAuth)
router.get('/', getWishlist)
router.post('/items', [body('productId').notEmpty(), validate], addWishlistItem)
router.delete('/items/:productId', removeWishlistItem)
export default router
