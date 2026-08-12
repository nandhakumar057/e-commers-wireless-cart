import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-6">
      <div className="text-8xl font-black bg-gradient-to-r from-brand-400 via-indigo-300 to-rose-400 bg-clip-text text-transparent">
        404
      </div>
      <h1 className="text-2xl font-bold text-white">Page Not Found</h1>
      <p className="text-sm text-slate-400 max-w-md">
        The catalog page or resource you are looking for has been moved, deleted, or does not exist.
      </p>
      <div className="flex items-center gap-4">
        <Link
          to="/"
          className="flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow"
        >
          <Home className="w-4 h-4" /> Return to Homepage
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
