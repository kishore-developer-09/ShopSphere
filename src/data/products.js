const products = [
  { id: 'p01', name: 'Studio Pro Wireless Headphones', category: 'Electronics', price: 8499, originalPrice: 11999, rating: 4.8, reviews: 284, stock: 18, isNew: true, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85', description: 'Immersive studio sound, adaptive noise cancellation and a comfortable all-day fit.' },
  { id: 'p02', name: 'Nova X Smartphone 256GB', category: 'Mobiles', price: 54999, originalPrice: 62999, rating: 4.7, reviews: 412, stock: 12, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=85', description: 'A vivid edge-to-edge display, pro-grade camera system and all-day battery life.' },
  { id: 'p03', name: 'Everyday Chrono Smartwatch', category: 'Electronics', price: 6999, originalPrice: 9999, rating: 4.5, reviews: 196, stock: 27, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85', description: 'Track your activity, stay connected and make every minute count.' },
  { id: 'p04', name: 'Cloud Knit Everyday Sneakers', category: "Men's Fashion", price: 3299, originalPrice: 4499, rating: 4.6, reviews: 153, stock: 34, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85', description: 'Lightweight cushioning and a breathable knit upper for wherever the day takes you.' },
  { id: 'p05', name: 'Luna Leather Crossbody', category: 'Accessories', price: 2799, originalPrice: 3599, rating: 4.4, reviews: 88, stock: 21, image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85', description: 'A beautifully considered everyday bag with room for all your essentials.' },
  { id: 'p06', name: 'Ceramic Pour-Over Coffee Set', category: 'Home & Living', price: 1899, originalPrice: 2499, rating: 4.8, reviews: 64, stock: 16, image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85', description: 'Bring the ritual of a slow, thoughtfully brewed coffee into your home.' },
  { id: 'p07', name: 'Sculpt & Glow Skincare Duo', category: 'Beauty & Personal Care', price: 1599, originalPrice: 2199, rating: 4.6, reviews: 124, stock: 42, isNew: true, image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85', description: 'A gentle daily duo designed to leave your skin feeling fresh and hydrated.' },
  { id: 'p08', name: 'MotionFlex Training Mat', category: 'Sports & Fitness', price: 2199, originalPrice: 2999, rating: 4.7, reviews: 97, stock: 25, image: 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?auto=format&fit=crop&w=900&q=85', description: 'A supportive, grippy surface for stretching, yoga and everyday movement.' },
  { id: 'p09', name: 'The Modern Linen Shirt', category: "Men's Fashion", price: 2499, originalPrice: 3299, rating: 4.5, reviews: 78, stock: 19, image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85', description: 'Relaxed tailoring in breathable linen, made for weekends and warm evenings.' },
  { id: 'p10', name: 'Soleil Weekend Tote', category: "Women's Fashion", price: 3199, originalPrice: 4299, rating: 4.7, reviews: 106, stock: 14, image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85', description: 'A versatile carryall with an easy silhouette and thoughtful details.' },
  { id: 'p11', name: 'Arc Table Lamp', category: 'Home & Living', price: 3899, originalPrice: 4999, rating: 4.6, reviews: 56, stock: 11, image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85', description: 'Soft, warm light and a sculptural profile for your favourite corner.' },
  { id: 'p12', name: 'Trailblazer Daypack 22L', category: 'Accessories', price: 2799, originalPrice: 3799, rating: 4.5, reviews: 144, stock: 30, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85', description: 'A lightweight, weather-ready daypack for city commutes and weekend trails.' },
  { id: 'p13', name: 'AirLite Bluetooth Speaker', category: 'Electronics', price: 3499, originalPrice: 4499, rating: 4.4, reviews: 218, stock: 22, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85', description: 'Room-filling sound in a compact, travel-friendly design.' },
  { id: 'p14', name: 'Everyday Ribbed Midi Dress', category: "Women's Fashion", price: 2899, originalPrice: 3699, rating: 4.6, reviews: 83, stock: 17, isNew: true, image: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=900&q=85', description: 'A soft, flattering silhouette that goes from daytime plans to dinner.' },
  { id: 'p15', name: 'Velocity Running Belt', category: 'Sports & Fitness', price: 999, originalPrice: 1499, rating: 4.3, reviews: 69, stock: 39, image: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=900&q=85', description: 'Keep your phone and essentials close without slowing down your run.' },
  { id: 'p16', name: 'Aero Buds True Wireless', category: 'Mobiles', price: 4999, originalPrice: 6499, rating: 4.5, reviews: 174, stock: 26, image: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=85', description: 'Clear calls, rich sound and a pocket-sized case built for life on the move.' },
  { id: 'p17', name: 'The Weekend Utility Jacket', category: 'Fashion', price: 4299, originalPrice: 5799, rating: 4.7, reviews: 91, stock: 13, isNew: true, image: 'https://images.unsplash.com/photo-1548126032-079a0fb0099d?auto=format&fit=crop&w=900&q=85', description: 'An easy layer with a relaxed shape and considered details for in-between days.' },
]

export const categories = [
  { name: 'Fashion', icon: 'Shirt', color: 'amber' },
  { name: 'Electronics', icon: 'Laptop', color: 'blue' },
  { name: 'Mobiles', icon: 'Smartphone', color: 'violet' },
  { name: "Men's Fashion", icon: 'Shirt', color: 'amber' },
  { name: "Women's Fashion", icon: 'ShoppingBag', color: 'rose' },
  { name: 'Home & Living', icon: 'Lamp', color: 'green' },
  { name: 'Beauty & Personal Care', icon: 'Sparkles', color: 'pink' },
  { name: 'Sports & Fitness', icon: 'Dumbbell', color: 'orange' },
  { name: 'Accessories', icon: 'Watch', color: 'indigo' },
]

export default products
