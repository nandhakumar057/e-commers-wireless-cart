import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fetchProducts, fetchCategories } from '../store/slices/productSlice';
import Hero from '../components/home/Hero';
import ProductGrid from '../components/product/ProductGrid';
import { ArrowRight, Flame, Layers, Sparkles } from 'lucide-react';

const Home = () => {
  const dispatch = useDispatch();
  const { products, categories, loading } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchCategories());
  }, [dispatch]);

  const featuredProducts = products.filter((p) => p.is_featured).slice(0, 4);
  const trendingProducts = products.filter((p) => p.is_trending).slice(0, 4);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Header */}
      <Hero />

      {/* Featured Categories Carousel / Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Layers className="w-6 h-6 text-brand-400" />
              <span>Browse Categories</span>
            </h2>
            <p className="text-sm text-slate-400">Tailored product collections</p>
          </div>
          <Link to="/shop" className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1">
            All Categories <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/shop?category=${cat.id}`}
              className="group relative rounded-2xl overflow-hidden glass-card aspect-[4/3] border border-slate-800 flex flex-col justify-end p-5 transition-transform duration-300 hover:-translate-y-1"
            >
              <img
                src={cat.image_url}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-60 group-hover:opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
              <div className="relative z-10">
                <h3 className="text-lg font-bold text-white group-hover:text-brand-300 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-300 line-clamp-1 mt-1">{cat.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-brand-400" />
              <span>Featured Selection</span>
            </h2>
            <p className="text-sm text-slate-400">Handpicked acoustic & wearable releases</p>
          </div>
          <Link to="/shop" className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1">
            View All Products <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <ProductGrid products={featuredProducts.length ? featuredProducts : products.slice(0, 4)} loading={loading} />
      </section>

      {/* Special Offer Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden glass-panel border border-brand-500/30 p-8 sm:p-12">
          <div className="absolute -right-10 -bottom-10 w-96 h-96 bg-brand-600/20 blur-[100px] rounded-full pointer-events-none" />
          <div className="relative z-10 max-w-xl space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold uppercase tracking-wider">
              Exclusive Promo
            </span>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-white">
              Get <span className="text-brand-400">10% OFF</span> Your First Order
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Use promo code <span className="font-mono text-white font-bold bg-slate-900 px-2 py-0.5 rounded border border-slate-700">AURA10</span> at checkout to unlock instant storewide savings.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-bold px-6 py-3 rounded-xl shadow-lg transition-all"
            >
              <span>Shop Discounted Items</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Flame className="w-6 h-6 text-rose-400" />
              <span>Trending Now</span>
            </h2>
            <p className="text-sm text-slate-400">Most sought-after items this week</p>
          </div>
        </div>

        <ProductGrid products={trendingProducts.length ? trendingProducts : products.slice(2, 6)} loading={loading} />
      </section>
    </div>
  );
};

export default Home;
