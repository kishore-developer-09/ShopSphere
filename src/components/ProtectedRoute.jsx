import { Navigate, useLocation } from 'react-router-dom'
import { useShop } from '../context/ShopContext'

export default function ProtectedRoute({ children, admin = false }) {
  const { user } = useShop()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />
  return children
}
