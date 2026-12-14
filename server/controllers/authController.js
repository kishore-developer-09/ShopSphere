import User from '../models/User.js'
import { createToken } from '../utils/token.js'

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  addresses: user.addresses || [],
})

export async function register(req, res) {
  const { name, email, phone = '', password } = req.body
  const user = await User.create({ name, email, phone, password })
  res.status(201).json({ user: publicUser(user), token: createToken(user._id) })
}

export async function login(req, res) {
  const { email, password } = req.body
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Email or password is not correct.' })
  }
  res.json({ user: publicUser(user), token: createToken(user._id) })
}

export async function profile(req, res) {
  res.json({ user: publicUser(req.user) })
}

export async function updateProfile(req, res) {
  const updates = {}
  for (const field of ['name', 'phone']) {
    if (typeof req.body[field] === 'string') updates[field] = req.body[field].trim()
  }
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true })
  res.json({ user: publicUser(user) })
}
