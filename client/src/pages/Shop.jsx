import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { SlidersHorizontal, X, PackageOpen, Search } from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import Pagination from '../components/Pagination.jsx';
import { PageLoader } from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { fetchShopProducts, fetchFilterMeta } from '../store/slices/productSlice.js';

const sortOptions = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'best-selling', label: 'Best Selling' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'newest', label: 'New Arrivals' },
];

export default function Shop() {
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const { products, pagination, isLoading } = useSelector((s) => s.products.shop);
  const filterMeta = useSelector((s) => s.products.filterMeta);

  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = params.get('search') || '';
  const category = params.get('category') || '';
  const brand = params.get('brand') || '';
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const minRating = params.get('minRating') || '';
  const inStock = params.get('inStock') || '';
  const sort = params.get('sort') || 'relevance';
  const page = Number(params.get('page')) || 1;

  useEffect(() => {
    dispatch(fetchFilterMeta());
  }, [dispatch]);

  useEffect(() => {
    const query = {};
    if (search) query.search = search;
    if (category) query.category = category;
    if (brand) query.brand = brand;
    if (minPrice) query.minPrice = minPrice;
    if (maxPrice) query.maxPrice = maxPrice;
    if (minRating) query.minRating = minRating;
    if (inStock) query.inStock = inStock;
    if (sort !== 'relevance') query.sort = sort;
    query.page = page;
    dispatch(fetchShopProducts(query));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [dispatch, search, category, brand, minPrice, maxPrice, minRating, inStock, sort, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setParams(next, { replace: true });
  };

  const clearAll = () => setParams({}, { replace: true });

  const activeFilterCount = useMemo(
    () => [category, brand, minPrice, maxPrice, minRating, inStock].filter(Boolean).length,
    [category, brand, minPrice, maxPrice, minRating, inStock]
  );

  const filterPanel = (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Category</h4>
        <div className="space-y-1.5">
          {filterMeta.categories?.map((c) => (
            <button
              key={c._id}
              onClick={() => updateParam('category', c.name === category ? '' : c.name)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                category === c.name
                  ? 'bg-brand-100 font-semibold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {c.name}
              <span className="text-xs text-slate-400">{c.productCount}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Price Range</h4>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => updateParam('minPrice', e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
          />
          <span className="text-slate-400">—</span>
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => updateParam('maxPrice', e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {[
            ['< ₹1K', '', '1000'],
            ['₹1K–5K', '1000', '5000'],
            ['₹5K–15K', '5000', '15000'],
            ['₹15K+', '15000', ''],
          ].map(([label, lo, hi]) => (
            <button
              key={label}
              onClick={() => {
                updateParam('minPrice', lo);
                updateParam('maxPrice', hi);
              }}
              className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                minPrice === lo && maxPrice === hi
                  ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                  : 'border-slate-200 text-slate-500 hover:border-brand-300 dark:border-slate-700 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div>
        <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Rating</h4>
        <div className="space-y-1.5">
          {[4, 3, 2].map((r) => (
            <button
              key={r}
              onClick={() => updateParam('minRating', minRating === String(r) ? '' : String(r))}
              className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                minRating === String(r)
                  ? 'bg-amber-50 font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <span className="text-amber-500">{'★'.repeat(r)}</span>
              <span className="text-slate-400">& up</span>
            </button>
          ))}
        </div>
      </div>

      {/* Brand */}
      <div>
        <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Brand</h4>
        <select
          value={brand}
          onChange={(e) => updateParam('brand', e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">All brands</option>
          {filterMeta.brands?.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
      </div>

      {/* Availability */}
      <div>
        <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={inStock === 'true'}
            onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')}
            className="h-4 w-4 rounded accent-brand-600"
          />
          In stock only
        </label>
      </div>

      <button
        onClick={clearAll}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-500 transition-colors hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:text-slate-400"
      >
        <X size={15} /> Clear all filters
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {search ? <>Results for "<span className="text-brand-600 dark:text-brand-400">{search}</span>"</> : category || 'Shop All Products'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {pagination.total} product{pagination.total !== 1 ? 's' : ''} found
          {activeFilterCount > 0 && <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">{activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''}</span>}
        </p>
      </div>

      <div className="flex gap-6">
        {/* Desktop sidebar */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">{filterPanel}</div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Toolbar */}
          <div className="mb-5 flex items-center justify-between gap-3">
            <button
              onClick={() => setFiltersOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 lg:hidden"
            >
              <SlidersHorizontal size={16} />
              Filters {activeFilterCount > 0 && <span className="rounded-full bg-brand-600 px-1.5 text-xs text-white">{activeFilterCount}</span>}
            </button>

            <div className="ml-auto flex items-center gap-2">
              <label className="text-xs font-medium text-slate-400">Sort</label>
              <select
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
              >
                {sortOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Products */}
          {isLoading ? (
            <PageLoader label="Loading products…" />
          ) : products.length === 0 ? (
            <EmptyState
              icon={PackageOpen}
              title="No products found"
              message={search ? `Nothing matches "${search}". Try different keywords or clear filters.` : 'Try adjusting your filters.'}
              actionLabel="Clear filters"
              onAction={clearAll}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {products.map((p, i) => (
                  <ProductCard key={p._id} product={p} index={i} />
                ))}
              </div>
              <div className="mt-10">
                <Pagination page={page} pages={pagination.pages} onPage={(p) => updateParam('page', String(p))} />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {filtersOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm lg:hidden"
          onClick={() => setFiltersOpen(false)}
        >
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            transition={{ type: 'tween', duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-5 dark:bg-slate-950"
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Filters</h3>
              <button onClick={() => setFiltersOpen(false)} className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close filters">
                <X size={18} />
              </button>
            </div>
            {filterPanel}
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
