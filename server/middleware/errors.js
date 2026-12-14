export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` })
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(error.errors).map((item) => item.message).join(' ') })
  }
  if (error.code === 11000) return res.status(409).json({ message: 'That email or product identifier is already in use.' })
  console.error(error)
  res.status(500).json({ message: 'Something went wrong. Please try again.' })
}
