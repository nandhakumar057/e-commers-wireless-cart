import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-7xl font-extrabold text-transparent" style={{ WebkitTextStroke: '2px #6366f1' }}>
        404
      </p>
      <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-900 dark:text-white">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-6 flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 px-6 py-3 text-sm font-bold text-white shadow-xl shadow-brand-600/25 transition-all hover:-translate-y-0.5"
      >
        <Compass size={16} /> Back to home
      </Link>
    </div>
  );
}
