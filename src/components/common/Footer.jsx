import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Mail, Phone, MapPin, ShieldCheck, Truck, RefreshCw, Lock } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 text-slate-400 mt-auto">
      {/* Value Proposition Badges */}
      <div className="border-b border-slate-900 bg-slate-900/40 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-4 p-4 rounded-xl glass-card">
            <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Express Shipping</h4>
              <p className="text-xs text-slate-400">Complimentary delivery over $150</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-xl glass-card">
            <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Guaranteed Quality</h4>
              <p className="text-xs text-slate-400">100% authentic curated goods</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-xl glass-card">
            <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 shrink-0">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">30-Day Returns</h4>
              <p className="text-xs text-slate-400">Hassle-free global exchange</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-xl glass-card">
            <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 shrink-0">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">Encrypted Payments</h4>
              <p className="text-xs text-slate-400">Razorpay & SSL Protected</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand Info */}
        <div className="space-y-4">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-wider text-white">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-400 flex items-center justify-center shadow-lg">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span>AURA<span className="text-brand-400">CART</span></span>
          </Link>
          <p className="text-xs leading-relaxed text-slate-400">
            Pioneering luxury minimalist e-commerce. Crafting timeless shopping experiences with uncompromising acoustic, technical, and aesthetic standard.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-sm font-semibold text-white mb-4 tracking-wider uppercase">Explore</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/shop" className="hover:text-brand-400 transition-colors">Catalog & Products</Link></li>
            <li><Link to="/shop?category=cat-1" className="hover:text-brand-400 transition-colors">Electronics & Audio</Link></li>
            <li><Link to="/shop?category=cat-2" className="hover:text-brand-400 transition-colors">Luxury Wearables</Link></li>
            <li><Link to="/shop?category=cat-3" className="hover:text-brand-400 transition-colors">Minimalist Apparel</Link></li>
          </ul>
        </div>

        {/* Customer Care */}
        <div>
          <h4 className="text-sm font-semibold text-white mb-4 tracking-wider uppercase">Customer Support</h4>
          <ul className="space-y-2.5 text-sm">
            <li><Link to="/orders" className="hover:text-brand-400 transition-colors">Track Order Status</Link></li>
            <li><Link to="/profile" className="hover:text-brand-400 transition-colors">Account Profile</Link></li>
            <li><Link to="/wishlist" className="hover:text-brand-400 transition-colors">Saved Items</Link></li>
            <li><a href="#" className="hover:text-brand-400 transition-colors">Shipping & Returns Policy</a></li>
          </ul>
        </div>

        {/* Contact Information */}
        <div>
          <h4 className="text-sm font-semibold text-white mb-4 tracking-wider uppercase">Contact Us</h4>
          <ul className="space-y-3 text-xs">
            <li className="flex items-center gap-2.5 text-slate-300">
              <MapPin className="w-4 h-4 text-brand-400 shrink-0" />
              <span>100 Innovation Parkway, Suite 400</span>
            </li>
            <li className="flex items-center gap-2.5 text-slate-300">
              <Phone className="w-4 h-4 text-brand-400 shrink-0" />
              <span>+1 (800) 555-AURA</span>
            </li>
            <li className="flex items-center gap-2.5 text-slate-300">
              <Mail className="w-4 h-4 text-brand-400 shrink-0" />
              <span>support@auracart.com</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} AuraCart Inc. All rights reserved. Built with React, Tailwind & Supabase.</p>
      </div>
    </footer>
  );
};

export default Footer;
