import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useShop } from '../context/ShopContext'

function AuthLayout({ children, title, caption, register = false }) {
  const location = useLocation()
  return <main className="auth-page"><div className="auth-aside"><Link className="brand auth-brand" to="/"><span className="brand-mark">✳</span><span>shop<span>sphere</span></span></Link><div><p className="eyebrow light-eyebrow">A GOOD PLACE TO BE</p><h1>Come on in.<br /><em>Good things</em><br />are waiting.</h1><p>Pick up where you left off, or find your first little something.</p></div><div className="auth-aside-bottom"><span>✳</span><p>Thoughtful finds. Everyday good.</p></div></div><section className="auth-form-side"><div className="auth-form-wrap"><p className="eyebrow">{register ? 'YOUR NEXT CHAPTER' : 'WELCOME BACK'}</p><h2>{title}</h2><p className="auth-caption">{caption}</p>{children}<div className="auth-switch">{register ? <>Already part of the good things? <Link to="/login" state={location.state}>Sign in</Link></> : <>New around here? <Link to="/register" state={location.state}>Create an account</Link></>}</div><p className="auth-safe"><ShieldCheck size={15} /> Your details are kept safe and sound.</p></div></section></main>
}

export function Login() {
  const { login } = useShop()
  const [values, setValues] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const redirect = location.state?.from?.pathname || '/account'

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login({ ...values, remember })
      navigate(redirect, { replace: true })
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We couldn’t sign you in. Check your details and try again.')
    } finally { setLoading(false) }
  }
  return <AuthLayout title="Welcome back." caption="Sign in to pick up right where you left off."><form className="auth-form" onSubmit={submit}><label>Email address<input type="email" autoComplete="email" value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} placeholder="you@example.com" required /></label><label>Password<div className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} placeholder="Enter your password" minLength="8" required /><button type="button" aria-label="Toggle password visibility" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>  <div className="auth-options"><label className="checkbox-label"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} /> Remember me</label><a className="muted-small forgot-link" href="mailto:hello@shopsphere.example?subject=Password%20reset">Forgot password?</a></div>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-dark auth-submit" disabled={loading}>{loading ? 'Signing you in…' : <>Sign in <ArrowRight size={17} /></>}</button></form></AuthLayout>
}

export function Register() {
  const { register } = useShop()
  const [values, setValues] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const redirect = location.state?.from?.pathname || '/account'

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (values.password !== values.confirmPassword) return setError('Those passwords don’t match. Give it another try.')
    setLoading(true)
    try {
      await register({ name: values.name, email: values.email, phone: values.phone, password: values.password })
      navigate(redirect, { replace: true })
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We couldn’t create your account. Please try again.')
    } finally { setLoading(false) }
  }
  return <AuthLayout register title="Let’s make it yours." caption="A few details and you’re in. Your cart will be right here."><form className="auth-form" onSubmit={submit}><label>Full name<input autoComplete="name" value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} placeholder="Your name" minLength="2" required /></label><label>Email address<input type="email" autoComplete="email" value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} placeholder="you@example.com" required /></label><label>Phone number <span className="optional-label">optional</span><input type="tel" autoComplete="tel" value={values.phone} onChange={(event) => setValues({ ...values, phone: event.target.value })} placeholder="+91 98765 43210" /></label><label>Password<div className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} placeholder="At least 8 characters" minLength="8" required /><button type="button" aria-label="Toggle password visibility" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label><label>Confirm password<input type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={values.confirmPassword} onChange={(event) => setValues({ ...values, confirmPassword: event.target.value })} placeholder="Enter it one more time" minLength="8" required /></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-dark auth-submit" disabled={loading}>{loading ? 'Creating your account…' : <>Create account <ArrowRight size={17} /></>}</button></form></AuthLayout>
}
