import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Dumbbell,
  Lamp,
  Laptop,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Watch,
} from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useShop } from '../context/ShopContext'

const categoryItems = [
  { name: 'Electronics', icon: Laptop, tone: 'sky', note: 'Smart things, made simple' },
  { name: 'Mobiles', icon: Smartphone, tone: 'lavender', note: 'Your world, in your hand' },
  { name: "Women's Fashion", icon: ShoppingBag, tone: 'blush', note: 'Pieces with personality' },
  { name: "Men's Fashion", icon: Shirt, tone: 'sand', note: 'Everyday, elevated' },
  { name: 'Fashion', icon: Shirt, tone: 'amber', note: 'The daily uniform, reimagined' },
  { name: 'Home & Living', icon: Lamp, tone: 'mint', note: 'Make room for good' },
  { name: 'Beauty & Personal Care', icon: Sparkles, tone: 'peach', note: 'A little time for you' },
  { name: 'Sports & Fitness', icon: Dumbbell, tone: 'blue', note: 'Find your feel-good' },
  { name: 'Accessories', icon: Watch, tone: 'lilac', note: 'The finishing touches' },
]

const lifestyleItems = [
  {
    name: 'The everyday uniform',
    category: "Women's Fashion",
    note: 'Easy layers. Better plans.',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1100&q=85',
    tone: 'rose',
  },
  {
    name: 'A softer kind of home',
    category: 'Home & Living',
    note: 'Little details, slower days.',
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1100&q=85',
    tone: 'sage',
  },
  {
    name: 'Find your outside',
    category: 'Sports & Fitness',
    note: 'Made for moving your way.',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1100&q=85',
    tone: 'gold',
  },
]

function Reveal({ children, className = '', delay = 0 }) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: reduceMotion ? 0 : 0.55, delay: reduceMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export default function Home() {
  const { products } = useShop()
  const reduceMotion = useReducedMotion()
  const featured = products.slice(0, 4)
  const bestSellers = [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 3)
  const arrivals = products.filter((product) => product.isNew).slice(0, 3)
  const editorPick = products.find((product) => product.id === 'p06') || products[0]

  return (
    <main className="home-page">
      <section className="editorial-hero">
        <div className="page-width editorial-hero-inner">
          <motion.div
            className="editorial-hero-copy"
            initial={reduceMotion ? false : { opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="eyebrow hero-eyebrow"><span className="eyebrow-dot" /> THE GOOD FINDS EDIT · VOL. 04</p>
            <h1>Find your<br />everyday <em>extra.</em></h1>
            <p className="hero-description">A fresh mix of things you’ll use, love, and wonder how you lived without. Thoughtfully picked, just for you.</p>
            <div className="hero-buttons">
              <Link className="button button-dark hero-cta" to="/products">Explore the edit <ArrowRight size={17} /></Link>
              <Link className="text-link hero-secondary" to="/products?sort=newest">Just dropped <ArrowDownRight size={16} /></Link>
            </div>
            <div className="hero-proof">
              <div className="avatar-stack" aria-hidden="true"><span>R</span><span>A</span><span>M</span><span>+</span></div>
              <p><strong>A little joy, delivered.</strong><br />Loved by everyday explorers</p>
            </div>
          </motion.div>

          <motion.div
            className="editorial-hero-art"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.8, delay: reduceMotion ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-image-frame">
              <img src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1500&q=90" alt="A confident look from the ShopSphere everyday style edit" fetchPriority="high" />
              <div className="hero-image-tint" />
              <span className="hero-image-index">A LITTLE MORE YOU · 2025</span>
            </div>
            <div className="hero-orbit-sticker"><span>GOOD<br />FINDS<br />ONLY</span><Sparkles size={16} /></div>
            <div className="hero-floating-note"><span className="floating-note-icon"><Star size={15} fill="currentColor" /></span><span><strong>Picked with purpose</strong><small>Little things, big difference</small></span></div>
            <div className="hero-caption"><span>01 — 04</span><span>Everyday, with a little extra</span></div>
          </motion.div>
        </div>
        <div className="hero-side-note" aria-hidden="true">GOOD THINGS, FINDING THEIR WAY</div>
      </section>

      <section className="trust-strip">
        <div className="page-width trust-items">
          <span><i>✳</i> Curated with care</span><span><i>↗</i> Free delivery over ₹999</span>
          <span><i>♡</i> Easy 7-day returns</span><span><i>⌁</i> Here when you need us</span>
        </div>
      </section>

      <Reveal>
        <section className="section page-width category-section">
          <div className="section-heading">
            <div><p className="eyebrow">A GOOD PLACE TO START</p><h2>Find your kind of thing.</h2><p className="section-subtitle">A few corners of the world, all under one roof.</p></div>
            <Link className="text-link" to="/products">Explore every category <ArrowRight size={16} /></Link>
          </div>
          <div className="category-grid category-mosaic">
            {categoryItems.map(({ name, icon: Icon, tone, note }, index) => (
              <motion.div key={name} whileHover={reduceMotion ? undefined : { y: -5 }} transition={{ duration: reduceMotion ? 0 : 0.22 }}>
                <Link to={`/products?category=${encodeURIComponent(name)}`} className={`category-card tone-${tone} category-card-editorial category-card-${index + 1}`}>
                  <span className="category-icon"><Icon size={24} strokeWidth={1.6} /></span>
                  <span className="category-name">{name}</span><span className="category-note">{note}</span>
                  <ArrowUpRight className="category-arrow" size={18} />
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="section trending-section">
          <div className="page-width">
            <div className="section-heading">
              <div><p className="eyebrow">THE INTERNET HAS GOOD TASTE</p><h2>Trending, for a reason.</h2><p className="section-subtitle">The little obsessions everyone’s talking about.</p></div>
              <Link className="text-link" to="/products?sort=popular">See what’s loved <ArrowRight size={16} /></Link>
            </div>
            <div className="product-grid product-grid-editorial">{featured.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="deal-banner page-width">
          <div className="deal-copy">
            <span className="deal-kicker">THE LITTLE UPGRADE EVENT</span>
            <h2>Good timing.<br /><em>Better finds.</em></h2>
            <p>New-season favourites, now with a little something off. Shop selected finds before they’re gone.</p>
            <Link className="button button-light" to="/products?sort=popular">Shop the edit <ArrowRight size={16} /></Link>
            <small>Offers shown on selected products.</small>
          </div>
          <div className="deal-image">
            <img src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1200&q=85" alt="Sunlit living room styled with considered home details" loading="lazy" />
            <div className="deal-stamp"><span>THE<br />SLOW<br />LIVING EDIT</span><Sparkles size={17} /></div>
            <div className="deal-note">01 / SOMETHING TO KEEP</div>
          </div>
          <span className="deal-decor" aria-hidden="true">✳</span>
        </section>
      </Reveal>

      <Reveal>
        <section className="section page-width arrivals-editorial">
          <div className="section-heading">
            <div><p className="eyebrow">JUST FOUND THEIR WAY IN</p><h2>Fresh from the good list.</h2><p className="section-subtitle">Meet the newest things to make room for.</p></div>
            <Link className="text-link" to="/products?sort=newest">See new arrivals <ArrowRight size={16} /></Link>
          </div>
          <div className="arrivals-layout">
            <Link className="arrival-feature" to={`/products/${editorPick.id}`}>
              <img src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1300&q=85" alt="A slow morning coffee ritual" loading="lazy" />
              <span className="arrival-feature-tag">THE EDITOR’S PICK</span>
              <span className="arrival-feature-copy"><small>MADE FOR SLOW MORNINGS</small><strong>A softer start<br />to your day.</strong><span>Meet the {editorPick.name} <ArrowRight size={15} /></span></span>
            </Link>
            <div className="arrival-product-grid">{arrivals.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="best-sellers-section">
          <div className="page-width">
            <div className="section-heading">
              <div><p className="eyebrow">THE COMMUNITY HAS SPOKEN</p><h2>Most-loved lately.</h2><p className="section-subtitle">The ones that keep finding their way into bags.</p></div>
              <Link className="text-link" to="/products?sort=popular">Meet the best sellers <ArrowRight size={16} /></Link>
            </div>
            <div className="best-seller-layout">
              <div className="best-seller-note"><span className="best-seller-star">✳</span><p className="eyebrow">GOOD THINGS, PASSED AROUND</p><h3>Consider this<br />your <em>shortlist.</em></h3><p>Real favourites, picked again and again by people who know a good thing when they find one.</p><Link className="text-link" to="/products?sort=popular">Shop the shortlist <ArrowRight size={15} /></Link><span className="best-seller-count">01 — 03</span></div>
              {bestSellers.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="section page-width lifestyle-section">
          <div className="section-heading">
            <div><p className="eyebrow">A LITTLE INSPIRATION, FOR YOUR LIFE</p><h2>Shop the feeling.</h2></div>
            <Link className="text-link" to="/products">Find your next thing <ArrowRight size={16} /></Link>
          </div>
          <div className="lifestyle-grid">
            {lifestyleItems.map((item, index) => (
              <Link className={`lifestyle-card lifestyle-${item.tone}`} to={`/products?category=${encodeURIComponent(item.category)}`} key={item.name}>
                <img src={item.image} alt="" loading="lazy" />
                <span className="lifestyle-number">0{index + 1} / THE GOOD LIFE</span>
                <span className="lifestyle-copy"><small>{item.note}</small><strong>{item.name}</strong><span>Explore the edit <ArrowRight size={15} /></span></span>
              </Link>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="testimonial-section">
          <div className="page-width testimonial-inner">
            <span className="testimonial-orbit" aria-hidden="true">“</span>
            <p className="eyebrow">KIND WORDS, REAL PEOPLE</p>
            <div className="testimonial-stars" aria-label="5 out of 5 stars"><Star /><Star /><Star /><Star /><Star /></div>
            <blockquote>“It’s like shopping with a friend who just <em>gets</em> your taste. Everything I’ve found here feels a little more special.”</blockquote>
            <div className="testimonial-author"><span className="author-avatar">K</span><span><strong>Kishore.</strong><small>ShopSphere customer</small></span></div>
            <div className="testimonial-count"><strong>4.9/5</strong><span>from 2,400+ happy notes</span></div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="brand-showcase page-width">
          <div className="brand-showcase-heading"><p className="eyebrow">GOOD COMPANY, GREAT FINDS</p><h2>Names you know.<br /><em>New ones to love.</em></h2></div>
          <div className="brand-wordmarks" aria-label="Featured collections"><span>everyday<span className="brand-wordmark-light">studio</span></span><span className="brand-wordmark-serif">slowform</span><span className="brand-wordmark-wide">NORTH / SOUTH</span><span className="brand-wordmark-script">kindred</span></div>
          <Link className="text-link" to="/products">Explore all the good things <ArrowRight size={16} /></Link>
        </section>
      </Reveal>
    </main>
  )
}
