import { Check, Heart, ShoppingBag, Star } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useShop } from '../context/ShopContext'

export default function ProductCard({ product, index = 0 }) {
  const { addToCart, wishlist, toggleWishlist } = useShop()
  const reduceMotion = useReducedMotion()
  const [added, setAdded] = useState(false)
  const saved = wishlist.includes(product.id)
  const discount = Math.round((1 - product.price / product.originalPrice) * 100)
  const secondaryImage = product.images?.[1] || product.secondaryImage
  const categoryClass = product.category.toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  useEffect(() => {
    if (!added) return undefined
    const timer = window.setTimeout(() => setAdded(false), 1300)
    return () => window.clearTimeout(timer)
  }, [added])

  return (
    <motion.article
      className="product-card"
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: reduceMotion ? 0 : 0.45, delay: reduceMotion ? 0 : (index % 4) * 0.07, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduceMotion ? undefined : { y: -5 }}
    >
      <div className="product-image-wrap">
        <Link to={`/products/${product.id}`} className="product-image-link" aria-label={`View ${product.name}`}>
          <img src={product.image} alt={product.name} loading="lazy" />
          {secondaryImage && <img className="product-secondary-image" src={secondaryImage} alt="" loading="lazy" />}
        </Link>
        <motion.button className={`wishlist-button ${saved ? 'is-saved' : ''}`} whileTap={reduceMotion ? undefined : { scale: 0.84 }} onClick={() => toggleWishlist(product.id)} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={saved}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={saved ? 'saved' : 'unsaved'} initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={reduceMotion ? undefined : { scale: 0.6, opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.16 }}>
              <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
            </motion.span>
          </AnimatePresence>
        </motion.button>
        {discount > 0 && <span className="discount-tag">{discount}% off</span>}
        {product.isNew && <span className="new-tag">Just in</span>}
        <motion.button className={`quick-add ${added ? 'quick-add-done' : ''}`} whileTap={reduceMotion ? undefined : { scale: 0.97 }} onClick={() => { addToCart(product); setAdded(true) }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={added ? 'added' : 'add'} className="quick-add-label" initial={reduceMotion ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -4 }} transition={{ duration: reduceMotion ? 0 : 0.14 }}>
              {added ? <><Check size={16} /> Added to bag</> : <><ShoppingBag size={16} /> Add to bag</>}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
      <div className="product-card-info">
        <p className={`product-category category-chip category-${categoryClass}`}>{product.category}</p>
        <Link className="product-title" to={`/products/${product.id}`}>{product.name}</Link>
        <div className="product-card-bottom">
          <div className="price-line"><strong>₹{product.price.toLocaleString('en-IN')}</strong><del>₹{product.originalPrice.toLocaleString('en-IN')}</del></div>
          <span className="rating"><Star size={13} fill="currentColor" /> {product.rating}</span>
        </div>
      </div>
    </motion.article>
  )
}
