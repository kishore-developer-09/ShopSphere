import jwt from 'jsonwebtoken'

export function createToken(userId) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required to issue tokens')
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: '7d' })
}
