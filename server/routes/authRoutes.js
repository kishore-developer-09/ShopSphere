import { Router } from 'express'
import { body } from 'express-validator'
import { login, profile, register, updateProfile } from '../controllers/authController.js'
import { requireAuth } from '../middleware/auth.js'
import { validate } from '../utils/validate.js'

const router = Router()
router.post('/register', [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters.'),
  body('email').isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
  body('phone').optional({ values: 'falsy' }).trim().isLength({ max: 20 }),
  body('password').isLength({ min: 8, max: 128 }).withMessage('Password must be at least 8 characters.'),
  validate,
], register)
router.post('/login', [
  body('email').isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
  validate,
], login)
router.get('/me', requireAuth, profile)
router.patch('/me', requireAuth, [body('name').optional().trim().isLength({ min: 2, max: 100 }), body('phone').optional().trim().isLength({ max: 20 }), validate], updateProfile)

export default router
