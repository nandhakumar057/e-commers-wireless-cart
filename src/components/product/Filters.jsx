import React from 'react';
import { Filter, RotateCcw, Star } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const Filters = ({ filters, categories, onFilterChange, onReset }) => {
  return (
    <div className="glass-panel p-5 rounded-2xl space-y-6 text-slate-200">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2 font-bold text-white text-base">
          <Filter className="w-4 h-4 text-brand-400" />
          <span>Refine Catalog</span>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Category Filter */}
      <div className="space-y-2.5">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Category</label>
        <div className="flex flex-col gap-1.5">
          <button
            onClick={() => onFilterChange({ category: 'all' })}
            className={`text-left text-sm px-3 py-2 rounded-xl transition-colors ${
              filters.category === 'all'
                ? 'bg-brand-600/30 text-brand-300 font-semibold border border-brand-500/40'
                : 'text-slate-300 hover:bg-slate-800/60'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onFilterChange({ category: cat.id })}
              className={`text-left text-sm px-3 py-2 rounded-xl transition-colors ${
                filters.category === cat.id
                  ? 'bg-brand-600/30 text-brand-300 font-semibold border border-brand-500/40'
                  : 'text-slate-300 hover:bg-slate-800/60'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range Slider */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-slate-400 uppercase tracking-wider">Max Price</span>
          <span className="text-brand-400 font-bold">{formatCurrency(filters.maxPrice || 1000)}</span>
        </div>
        <input
          type="range"
          min="50"
          max="1000"
          step="25"
          value={filters.maxPrice || 1000}
          onChange={(e) => onFilterChange({ maxPrice: Number(e.target.value) })}
          className="w-full accent-brand-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-slate-500">
          <span>$50</span>
          <span>$1000+</span>
        </div>
      </div>

      {/* Minimum Rating Filter */}
      <div className="space-y-2.5">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Minimum Rating</label>
        <div className="flex items-center gap-2">
          {[4, 3, 2, 1].map((stars) => (
            <button
              key={stars}
              onClick={() => onFilterChange({ rating: filters.rating === stars ? 0 : stars })}
              className={`flex-1 py-1.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                filters.rating === stars
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700'
              }`}
            >
              <span>{stars}</span>
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            </button>
          ))}
        </div>
      </div>

      {/* Sort By Dropdown */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Sort Order</label>
        <select
          value={filters.sortBy || 'featured'}
          onChange={(e) => onFilterChange({ sortBy: e.target.value })}
          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-brand-500"
        >
          <option value="featured">Featured First</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Top Rated</option>
          <option value="newest">Newest Arrivals</option>
        </select>
      </div>
    </div>
  );
};

export default Filters;
