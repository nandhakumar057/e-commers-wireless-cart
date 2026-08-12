import React from 'react';
import ProductCard from './ProductCard';
import LoadingSpinner from '../common/LoadingSpinner';

const ProductGrid = ({ products = [], loading = false, emptyMessage = 'No products found matching your filters.' }) => {
  if (loading) {
    return <LoadingSpinner label="Loading catalog items..." />;
  }

  if (products.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-12 text-center my-6">
        <p className="text-slate-400 text-base mb-2 font-medium">{emptyMessage}</p>
        <p className="text-xs text-slate-500">Try adjusting your search criteria or resetting filters.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};

export default ProductGrid;
