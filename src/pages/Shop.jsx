import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts, fetchCategories, setFilter, resetFilters } from '../store/slices/productSlice';
import SearchBar from '../components/common/SearchBar';
import Filters from '../components/product/Filters';
import ProductGrid from '../components/product/ProductGrid';
import { Filter, SlidersHorizontal } from 'lucide-react';

const Shop = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');

  const { products, categories, filters, loading } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchCategories());
    if (categoryParam) {
      dispatch(setFilter({ category: categoryParam }));
    }
  }, [dispatch, categoryParam]);

  useEffect(() => {
    dispatch(fetchProducts(filters));
  }, [dispatch, filters]);

  const handleSearch = (query) => {
    dispatch(setFilter({ search: query }));
  };

  const handleFilterChange = (newFilters) => {
    dispatch(setFilter(newFilters));
  };

  const handleReset = () => {
    dispatch(resetFilters());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-panel p-6 rounded-2xl">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Store Catalog</h1>
          <p className="text-xs text-slate-400">Discover luxury audio, wearables, apparel, and workspace products</p>
        </div>

        <div className="w-full md:w-96">
          <SearchBar onSearch={handleSearch} />
        </div>
      </div>

      {/* Main Shop Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Filters Sidebar */}
        <div className="lg:col-span-3">
          <Filters
            filters={filters}
            categories={categories}
            onFilterChange={handleFilterChange}
            onReset={handleReset}
          />
        </div>

        {/* Product Grid Area */}
        <div className="lg:col-span-9 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Showing <strong className="text-white">{products.length}</strong> available items</span>
          </div>

          <ProductGrid products={products} loading={loading} />
        </div>
      </div>
    </div>
  );
};

export default Shop;
