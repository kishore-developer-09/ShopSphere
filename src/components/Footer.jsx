import { ArrowRight, Camera, Play, Send, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useShop } from '../context/ShopContext'

export default function Footer() {
  const { notify } = useShop()
  const subscribe = (event) => {
    event.preventDefault()
    event.currentTarget.reset()
    notify('You are on the list. Look out for good things.')
  }
  return (
    <footer className="site-footer">
      <div className="newsletter">
        <div className="page-width newsletter-inner">
          <div><p className="eyebrow light-eyebrow">THE GOOD STUFF, FIRST</p><h2>A little joy in your inbox.</h2><p>New finds, thoughtful stories and a welcome treat on your first order.</p></div>
          <form className="newsletter-form" onSubmit={subscribe}><label className="sr-only" htmlFor="newsletter-email">Your email address</label><input id="newsletter-email" type="email" placeholder="Your email address" required /><button aria-label="Subscribe"><ArrowRight size={19} /></button></form>
        </div>
      </div>
      <div className="page-width footer-content">
        <div className="footer-brand"><Link className="brand footer-logo" to="/"><span className="brand-mark"><Send size={17} /></span><span>shop<span>sphere</span></span></Link><p>Find things that make every day a little more you.</p><div className="social-links"><a href="https://instagram.com" aria-label="Instagram"><Camera size={18} /></a><a href="https://facebook.com" aria-label="Facebook"><UsersRound size={18} /></a><a href="https://youtube.com" aria-label="YouTube"><Play size={18} /></a></div></div>
        <div className="footer-column"><h3>Discover</h3><Link to="/products">Shop all</Link><Link to="/products?sort=newest">New arrivals</Link><Link to="/products?sort=popular">Best sellers</Link><Link to="/products?category=Home%20%26%20Living">Home & living</Link></div>
        <div className="footer-column"><h3>Help & support</h3><Link to="/account">My account</Link><Link to="/cart">Your bag</Link><Link to="/login">Sign in</Link><a href="mailto:hello@shopsphere.example">Contact us</a></div>
        <div className="footer-column footer-note"><h3>Made for good finds.</h3><p>Curated essentials from the brands and makers you’ll want to know.</p><p className="trust-note">Secure checkout · Easy returns · Here to help</p></div>
      </div>
      <div className="footer-bottom page-width"><span>© 2026 ShopSphere. Made with care.</span><span>Thoughtful finds. Everyday good.</span></div>
    </footer>
  )
}
