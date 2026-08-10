import { Link } from 'react-router-dom';
import { ShoppingBag, Github, Twitter, Instagram, Mail, Phone, MapPin } from 'lucide-react';

const shopLinks = [
  { label: 'Electronics', to: '/shop?category=Electronics' },
  { label: 'Mobiles', to: '/shop?category=Mobiles' },
  { label: 'Laptops', to: '/shop?category=Laptops' },
  { label: 'Fashion', to: '/shop?category=Fashion' },
  { label: 'Home Appliances', to: '/shop?category=Home%20Appliances' },
  { label: 'Books', to: '/shop?category=Books' },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-600 text-white shadow-lg shadow-brand-500/30">
                <ShoppingBag size={19} />
              </span>
              <span className="font-display text-xl font-extrabold tracking-tight">
                Shop<span className="bg-gradient-to-r from-brand-600 to-accent-500 bg-clip-text text-transparent">Sphere</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              Your one-stop modern e-commerce platform. Shop the latest products with secure payments, fast delivery and easy returns.
            </p>
            <div className="mt-5 flex gap-2">
              {[Github, Twitter, Instagram].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="Social link"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition-all hover:-translate-y-0.5 hover:bg-brand-600 hover:text-white dark:bg-slate-800 dark:text-slate-400"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">Shop</h4>
            <ul className="mt-4 space-y-2.5">
              {shopLinks.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-sm text-slate-500 transition-colors hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">Account</h4>
            <ul className="mt-4 space-y-2.5">
              {[
                { label: 'My Orders', to: '/orders' },
                { label: 'Wishlist', to: '/wishlist' },
                { label: 'Cart', to: '/cart' },
                { label: 'Profile', to: '/profile' },
                { label: 'Admin Dashboard', to: '/admin' },
              ].map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-sm text-slate-500 transition-colors hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">Get in touch</h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-500 dark:text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-brand-500" />
                ShopSphere HQ, MG Road, Bengaluru, India
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="shrink-0 text-brand-500" /> +91 98765 43210
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="shrink-0 text-brand-500" /> support@shopsphere.app
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-400 dark:border-slate-800 sm:flex-row">
          <p>© {new Date().getFullYear()} ShopSphere. All rights reserved.</p>
          <p>
            Built with <span className="text-brand-500">React</span>, <span className="text-brand-500">Express</span> &{' '}
            <span className="text-brand-500">MongoDB</span> ♥
          </p>
        </div>
      </div>
    </footer>
  );
}
