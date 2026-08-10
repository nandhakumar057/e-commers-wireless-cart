import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Truck, ShieldCheck, RotateCcw, Headphones, TrendingUp } from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import { fetchFeatured, fetchFilterMeta } from '../store/slices/productSlice.js';

const valueProps = [
  { icon: Truck, title: 'Free Shipping', desc: 'On orders above ₹999' },
  { icon: ShieldCheck, title: 'Secure Payments', desc: '256-bit SSL encrypted' },
  { icon: RotateCcw, title: 'Easy Returns', desc: '7-day return policy' },
  { icon: Headphones, title: '24/7 Support', desc: 'We are always here' },
];

export default function Home() {
  const dispatch = useDispatch();
  const featured = useSelector((s) => s.products.featured);
  const filterMeta = useSelector((s) => s.products.filterMeta);

  useEffect(() => {
    dispatch(fetchFeatured());
    dispatch(fetchFilterMeta());
  }, [dispatch]);

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-accent-400/10 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-accent-400/20 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-4 py-1.5 text-xs font-semibold text-brand-700 backdrop-blur dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300">
              <Sparkles size={13} /> New season · Up to 40% off
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              Everything you love,{' '}
              <span className="bg-gradient-to-r from-brand-600 via-accent-500 to-rose-500 bg-clip-text text-transparent">
                delivered fast.
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              Discover thousands of products across electronics, fashion, home and more — with secure checkout, real-time order tracking and prices you'll love.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-600 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-brand-600/30 transition-all hover:-translate-y-0.5 hover:shadow-2xl"
              >
                Shop Now
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/shop?sort=newest"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white/80 px-7 py-3.5 text-sm font-bold text-slate-700 backdrop-blur transition-all hover:-translate-y-0.5 hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:text-brand-300"
              >
                <TrendingUp size={17} /> New Arrivals
              </Link>
            </div>
            <div className="mt-10 flex items-center gap-8">
              {[
                ['50K+', 'Products'],
                ['120K+', 'Happy customers'],
                ['4.8★', 'Average rating'],
              ].map(([num, label]) => (
                <div key={label}>
                  <p className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">{num}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="relative hidden lg:block"
          >
            <div className="grid grid-cols-2 gap-4">
              <img src="https://picsum.photos/seed/hero1/500/650" alt="Featured product" className="mt-10 h-64 w-full rounded-3xl object-cover shadow-2xl" />
              <img src="https://picsum.photos/seed/hero2/500/500" alt="Featured product" className="h-64 w-full rounded-3xl object-cover shadow-2xl" />
              <img src="https://picsum.photos/seed/hero3/500/500" alt="Featured product" className="h-64 w-full rounded-3xl object-cover shadow-2xl" />
              <img src="https://picsum.photos/seed/hero4/500/650" alt="Featured product" className="-mt-10 h-64 w-full rounded-3xl object-cover shadow-2xl" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ---------- Value props ---------- */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="-mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/70 bg-white/80 p-4 shadow-lg shadow-slate-200/50 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none lg:grid-cols-4">
          {valueProps.map((v, i) => (
            <motion.div
              key={v.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-brand-50 dark:hover:bg-slate-800"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/15 to-accent-500/15 text-brand-600 dark:text-brand-400">
                <v.icon size={20} />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{v.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{v.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------- Categories ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">Shop by Category</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Find exactly what you're looking for</p>
          </div>
          <Link to="/shop" className="hidden items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 sm:flex">
            View all <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filterMeta.categories?.slice(0, 8).map((cat, i) => (
            <motion.div
              key={cat._id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="group relative block overflow-hidden rounded-2xl bg-slate-200 shadow-md transition-all hover:-translate-y-1 hover:shadow-2xl dark:bg-slate-800"
              >
                <img
                  src={cat.image || 'https://picsum.photos/seed/cat/400/300'}
                  alt={cat.name}
                  loading="lazy"
                  className="h-36 w-full object-cover transition-transform duration-500 group-hover:scale-110 sm:h-44"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="font-display text-base font-bold text-white">{cat.name}</p>
                  <p className="text-xs text-slate-300">{cat.productCount || 0} products</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------- Featured ---------- */}
      <section className="bg-white py-14 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">Handpicked</span>
              <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">Featured Products</h2>
            </div>
            <Link to="/shop" className="flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
              Browse all <ArrowRight size={15} />
            </Link>
          </div>

          {featured.length ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {featured.slice(0, 8).map((p, i) => (
                <ProductCard key={p._id} product={p} index={i} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-400 dark:border-slate-700">
              No products yet — run <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">npm run seed</code> to load demo data.
            </div>
          )}
        </div>
      </section>

      {/* ---------- CTA banner ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-700 via-brand-600 to-accent-600 px-8 py-14 text-center shadow-2xl shadow-brand-700/30">
          <div className="pointer-events-none absolute -left-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -right-10 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <h2 className="relative font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Get 10% off your first order 🎉
          </h2>
          <p className="relative mx-auto mt-3 max-w-md text-sm text-brand-100">
            Sign up now and use code <span className="rounded-lg bg-white/20 px-2.5 py-1 font-mono font-bold text-white">WELCOME10</span> at checkout.
          </p>
          <Link
            to="/register"
            className="relative mt-7 inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-3.5 text-sm font-bold text-brand-700 shadow-xl transition-all hover:-translate-y-0.5 hover:shadow-2xl"
          >
            Create free account <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
