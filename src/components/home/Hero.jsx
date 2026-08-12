import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, ShieldCheck, Zap } from 'lucide-react';

const Hero = () => {
  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28">
      {/* Background Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-brand-600/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[300px] h-[300px] bg-indigo-500/15 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Hero Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-300 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-brand-400" />
              <span>Next-Gen Shopping Destination</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.1]">
              Redefining <span className="bg-gradient-to-r from-brand-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">Luxury Tech</span> & Lifestyle
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Curated studio audio, aerospace smartwatch timepieces, and modern desk workspace essentials. Crafted for those who appreciate engineering perfection.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/shop"
                className="flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold px-6 py-3.5 rounded-xl shadow-lg shadow-brand-600/30 transition-all hover:scale-[1.02]"
              >
                <span>Explore Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/shop?category=cat-1"
                className="flex items-center gap-2 bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-slate-700/80 font-medium px-6 py-3.5 rounded-xl transition-all"
              >
                <span>Featured Audio</span>
              </Link>
            </div>

            {/* Micro stats */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-800/80 max-w-lg">
              <div>
                <p className="text-2xl font-bold text-white">40k+</p>
                <p className="text-xs text-slate-400">Happy Customers</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">4.9/5</p>
                <p className="text-xs text-slate-400">Average Rating</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">24h</p>
                <p className="text-xs text-slate-400">Dispatch Guarantee</p>
              </div>
            </div>
          </motion.div>

          {/* Right Hero Visual Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="lg:col-span-5 relative"
          >
            <div className="relative glass-card rounded-3xl p-4 sm:p-6 overflow-hidden border border-slate-700/50 shadow-2xl group">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-900 mb-5">
                <img
                  src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop"
                  alt="AuraSound Headphones"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-3 left-3 bg-brand-600/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full shadow">
                  Featured Launch
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-brand-400 uppercase tracking-wider">Audio Series</span>
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                    Save $50
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white">AuraSound Hybrid Headphones</h3>
                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-extrabold text-white">$249.99</span>
                    <span className="text-sm text-slate-500 line-through">$299.99</span>
                  </div>
                  <Link
                    to="/product/prod-1"
                    className="text-xs font-semibold text-brand-300 hover:text-white flex items-center gap-1"
                  >
                    View Specs <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
