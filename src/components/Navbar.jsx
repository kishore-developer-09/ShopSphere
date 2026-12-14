import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { ArrowRight, Heart, Menu, Search, ShoppingBag, Sparkles, UserRound, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useShop } from '../context/ShopContext'

const navigationCategories = [
  ['Electronics', 'Electronics'],
  ['Mobiles', 'Mobiles'],
  ['Fashion', 'Fashion'],
  ['Women', "Women's Fashion"],
  ['Men', "Men's Fashion"],
  ['Home & living', 'Home & Living'],
  ['Sports & fitness', 'Sports & Fitness'],
]

export default function Navbar() {
  const { cartCount, wishlist, user, products } = useShop()
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const suggestions = query.trim()
    ? products.filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 4)
    : []

  const search = (event) => {
    event.preventDefault()
    navigate(`/products${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ''}`)
    setMenuOpen(false)
    setMegaOpen(false)
    setSearchOpen(false)
  }

  const closeMenus = () => {
    setMenuOpen(false)
    setMegaOpen(false)
  }

  return (
    <>
      <div className="announcement"><Sparkles size={12} /> A little something extra: free delivery on orders over ₹999 <span>·</span> Thoughtfully found, just for you</div>
      <header className="site-header">
        <div className="nav-main page-width">
          <button className="icon-button mobile-menu-button" aria-label="Toggle menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <Link className="brand" to="/" aria-label="ShopSphere home" onClick={closeMenus}>
            <span className="brand-mark"><ShoppingBag size={19} strokeWidth={2.5} /></span>
            <span>shop<span>sphere</span></span>
          </Link>
          <div className="search-shell" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false) }}>
            <form className="search-form" onSubmit={search}>
              <Search size={19} />
              <input aria-label="Search products" value={query} onFocus={() => setSearchOpen(true)} onChange={(event) => { setQuery(event.target.value); setSearchOpen(true) }} placeholder="Search finds, brands and little upgrades" />
              <button type="submit">Search</button>
            </form>
            <AnimatePresence>
              {searchOpen && suggestions.length > 0 && (
                <motion.div className="search-suggestions" initial={reduceMotion ? false : { opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: 5 }} transition={{ duration: reduceMotion ? 0 : 0.16 }}>
                  <p className="search-suggestions-title">A few good matches</p>
                  {suggestions.map((product) => (
                    <Link key={product.id} to={`/products/${product.id}`} onClick={() => setSearchOpen(false)}>
                      <img src={product.image} alt="" />
                      <span><strong>{product.name}</strong><small>{product.category}</small></span>
                      <ArrowRight size={15} />
                    </Link>
                  ))}
                  <button className="search-all-results" onClick={search}>See all results for “{query.trim()}” <ArrowRight size={14} /></button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="nav-actions">
            <Link className="nav-action" to="/wishlist" aria-label="Wishlist" onClick={closeMenus}><Heart size={20} /><span className="action-label">Wishlist</span>{wishlist.length > 0 && <b className="count-badge">{wishlist.length}</b>}</Link>
            <Link className="nav-action" to="/cart" aria-label="Shopping bag" onClick={closeMenus}><ShoppingBag size={20} /><span className="action-label">Bag</span>{cartCount > 0 && <b className="count-badge">{cartCount}</b>}</Link>
            <Link className="nav-action account-action" to={user ? '/account' : '/login'} aria-label="Account" onClick={closeMenus}><UserRound size={20} /><span className="action-label">{user ? 'Account' : 'Sign in'}</span></Link>
          </div>
        </div>
        <nav className={`category-nav ${menuOpen ? 'category-nav-open' : ''}`} aria-label="Shop categories">
          <div className="page-width category-nav-inner">
            <div className="nav-explore-wrap" onMouseEnter={() => setMegaOpen(true)} onMouseLeave={() => setMegaOpen(false)}>
              <button className="nav-explore" aria-expanded={megaOpen} onClick={() => setMegaOpen(!megaOpen)} onFocus={() => setMegaOpen(true)}>Explore <span>all the good things</span></button>
              <AnimatePresence>
                {megaOpen && (
                  <motion.div className="mega-menu" initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: 7 }} transition={{ duration: reduceMotion ? 0 : 0.18 }}>
                    <div className="mega-menu-links">
                      <p className="eyebrow">SHOP BY CATEGORY</p>
                      {navigationCategories.map(([label, category]) => <Link key={category} to={`/products?category=${encodeURIComponent(category)}`} onClick={closeMenus}>{label}<ArrowRight size={14} /></Link>)}
                    </div>
                    <Link className="mega-feature" to="/products?sort=newest" onClick={closeMenus}>
                      <img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80" alt="" />
                      <span><small>THE NEW-SEASON EDIT</small><strong>Find a fresh favourite.</strong><span>Discover what’s just arrived <ArrowRight size={14} /></span></span>
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {navigationCategories.slice(0, 6).map(([label, category]) => <Link key={category} onClick={closeMenus} to={`/products?category=${encodeURIComponent(category)}`}>{label}</Link>)}
            <Link className="nav-sale" onClick={closeMenus} to="/products?sort=popular">The edit <span>New</span></Link>
          </div>
        </nav>
      </header>
    </>
  )
}
