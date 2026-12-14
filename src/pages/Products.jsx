import { useMemo, useState } from 'react'
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useShop } from '../context/ShopContext'

export default function Products() {
  const { products } = useShop()
  const [params, setParams] = useSearchParams()
  const [min, setMin] = useState('')
  const [max, setMax] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const query = params.get('search') || ''
  const category = params.get('category') || ''
  const sort = params.get('sort') || 'featured'
  const filterKey = `${query}|${category}|${min}|${max}|${sort}`
  const [pagination, setPagination] = useState({ filterKey: '', count: 8 })
  const visibleCount = pagination.filterKey === filterKey ? pagination.count : 8
  const categories = [...new Set(products.map((product) => product.category))]
  const filtered = useMemo(() => {
    let result = products.filter((product) => {
      const matchesSearch = `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query.toLowerCase())
      return matchesSearch && (!category || product.category === category)
        && (!min || product.price >= Number(min)) && (!max || product.price <= Number(max))
    })
    if (sort === 'price-low') result = [...result].sort((a, b) => a.price - b.price)
    if (sort === 'price-high') result = [...result].sort((a, b) => b.price - a.price)
    if (sort === 'popular') result = [...result].sort((a, b) => b.reviews - a.reviews)
    if (sort === 'newest') result = [...result].sort((a, b) => Number(b.isNew) - Number(a.isNew))
    return result
  }, [products, query, category, min, max, sort])
  const setCategory = (value) => {
    const next = new URLSearchParams(params)
    if (value) next.set('category', value)
    else next.delete('category')
    setParams(next)
  }
  const sortOptions = [['featured', 'Recommended'], ['popular', 'Most popular'], ['newest', 'Just arrived'], ['price-low', 'Price: low to high'], ['price-high', 'Price: high to low']]

  return (
    <main className="catalog-page page-width">
      <div className="breadcrumbs"><a href="/">Home</a><span>/</span><span>Shop all</span></div>
      <div className="catalog-heading"><div><p className="eyebrow">MADE FOR YOUR EVERYDAY</p><h1>{category || (query ? `Find “${query}”` : 'The ShopSphere edit')}</h1><p>Good things, thoughtfully found. Take a look around.</p></div><div className="catalog-count">{filtered.length} thoughtfully found</div></div>
      <div className="catalog-toolbar"><button className="filter-toggle" onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={17} /> Filters <ChevronDown size={15} /></button><div className="active-filter">{category && <button onClick={() => setCategory('')}>{category}<X size={14} /></button>}{query && <span>“{query}”</span>}</div><label className="sort-select">Sort by <select value={sort} onChange={(event) => { const next = new URLSearchParams(params); next.set('sort', event.target.value); setParams(next) }}>{sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><ChevronDown size={15} /></label></div>
      <div className="catalog-layout">
        <aside className={`filter-sidebar ${filtersOpen ? 'filters-open' : ''}`}><div className="filter-heading"><h2>Filters</h2><button onClick={() => { setCategory(''); setMin(''); setMax('') }}>Clear all</button></div><div className="filter-group"><h3>Category</h3>{categories.map((item) => <label className="filter-option" key={item}><input type="radio" name="category" checked={category === item} onChange={() => setCategory(item)} /><span>{item}</span><small>{products.filter((product) => product.category === item).length}</small></label>)}</div><div className="filter-group"><h3>Price range</h3><div className="price-inputs"><label>₹ <input type="number" min="0" placeholder="Min" value={min} onChange={(event) => setMin(event.target.value)} /></label><span>—</span><label>₹ <input type="number" min="0" placeholder="Max" value={max} onChange={(event) => setMax(event.target.value)} /></label></div><p className="filter-hint">Prices shown in Indian rupees</p></div><button className="button button-dark filter-apply" onClick={() => setFiltersOpen(false)}>Show {filtered.length} finds</button></aside>
        <div className="catalog-results">{filtered.length ? <><div className="product-grid">{filtered.slice(0, visibleCount).map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>{visibleCount < filtered.length && <div className="load-more-wrap"><p>Showing {Math.min(visibleCount, filtered.length)} of {filtered.length} finds</p><button className="outline-button" onClick={() => setPagination({ filterKey, count: visibleCount + 8 })}>Load a few more <ChevronDown size={15} /></button></div>}</> : <div className="empty-state"><span className="empty-icon">⌕</span><h2>No finds just yet</h2><p>Try a different search or clear a filter to see what’s out there.</p><button className="button button-dark" onClick={() => { setParams({}); setMin(''); setMax('') }}>Clear filters</button></div>}</div>
      </div>
    </main>
  )
}
