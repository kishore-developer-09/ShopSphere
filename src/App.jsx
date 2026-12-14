import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import { ShopProvider, useShop } from './context/ShopContext'

const Home = lazy(() => import('./pages/Home'))
const Products = lazy(() => import('./pages/Products'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))
const Cart = lazy(() => import('./pages/Commerce').then((module) => ({ default: module.Cart })))
const Checkout = lazy(() => import('./pages/Commerce').then((module) => ({ default: module.Checkout })))
const Wishlist = lazy(() => import('./pages/Commerce').then((module) => ({ default: module.Wishlist })))
const Login = lazy(() => import('./pages/Auth').then((module) => ({ default: module.Login })))
const Register = lazy(() => import('./pages/Auth').then((module) => ({ default: module.Register })))
const Payment = lazy(() => import('./pages/Payment'))
const Account = lazy(() => import('./pages/Account'))
const OrderSuccess = lazy(() => import('./pages/Account').then((module) => ({ default: module.OrderSuccess })))
const Admin = lazy(() => import('./pages/Admin'))

function Shell() {
  const { toast } = useShop()
  const location = useLocation()
  const reduceMotion = useReducedMotion()
  const authPage = ['/login', '/register'].includes(location.pathname)
  const adminPage = location.pathname.startsWith('/admin')
  const barePage = authPage || adminPage
  return <div className={`app-shell ${barePage ? 'app-shell-bare' : ''}`}>{!barePage && <Navbar />}
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        className="route-transition"
        key={location.pathname}
        initial={reduceMotion ? false : { opacity: 0, y: 7 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion ? undefined : { opacity: 0, y: -5 }}
        transition={{ duration: reduceMotion ? 0 : 0.22, ease: 'easeOut' }}
      >
        <Suspense fallback={<main className="page-width loading-page" aria-live="polite"><span className="loading-spinner" /><p>Opening the good finds…</p></main>}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
            <Route path="/payment/:orderId" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
            <Route path="/order-success/:orderId" element={<ProtectedRoute><OrderSuccess /></ProtectedRoute>} />
            <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
            <Route path="/admin/*" element={<ProtectedRoute admin><Admin /></ProtectedRoute>} />
            <Route path="*" element={<main className="page-width not-found"><p className="eyebrow">404 · THIS WAY, PLEASE</p><h1>Looks like this page took a little detour.</h1><p>Let’s get you back to the good finds.</p><Link className="button button-dark" to="/">Back to the home page <ArrowRight size={16} /></Link></main>} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
    {!barePage && <Footer />}{toast && <div className="toast-message" role="status"><span><Check size={15} /></span>{toast}</div>}</div>
}

export default function App() {
  return <ShopProvider><BrowserRouter><Shell /></BrowserRouter></ShopProvider>
}
