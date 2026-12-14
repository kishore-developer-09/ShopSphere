import { validationResult } from 'express-validator'

export function validate(req, res, next) {
  const result = validationResult(req)
  if (!result.isEmpty()) return res.status(400).json({ message: result.array().map((error) => error.msg).join(' ') })
  next()
}
