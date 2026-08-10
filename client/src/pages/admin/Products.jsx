import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Search, Pencil, Trash2, Minus, PackageX } from 'lucide-react';
import { productAPI } from '../../api/index.js';
import { fetchAdminProducts } from '../../store/slices/productSlice.js';
import { addToast } from '../../store/slices/uiSlice.js';
import { formatINR, finalPrice } from '../../utils/helpers.js';
import Pagination from '../../components/Pagination.jsx';
import { PageLoader } from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';

export default function AdminProducts() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { products, pagination, isLoading } = useSelector((s) => s.products.admin);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    dispatch(fetchAdminProducts({ page, search: debounced || undefined, limit: 12 }));
  }, [dispatch, page, debounced]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await productAPI.remove(id);
      dispatch(addToast({ type: 'success', message: 'Product deleted.' }));
      dispatch(fetchAdminProducts({ page, search: debounced || undefined, limit: 12 }));
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.response?.data?.message || 'Delete failed.' }));
    }
  };

  const adjustStock = async (id, qty, op) => {
    try {
      await productAPI.updateStock(id, qty, op);
      dispatch(fetchAdminProducts({ page, search: debounced || undefined, limit: 12 }));
      dispatch(addToast({ type: 'success', message: 'Stock updated.' }));
    } catch {
      dispatch(addToast({ type: 'error', message: 'Stock update failed.' }));
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Products</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{pagination.total} products</p>
        </div>
        <button
          onClick={() => navigate('/admin/products/new')}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5"
        >
          <Plus size={16} /> Add product
        </button>
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search products…"
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900"
        />
      </div>

      {isLoading && products.length === 0 ? (
        <PageLoader label="Loading products…" />
      ) : products.length === 0 ? (
        <EmptyState icon={PackageX} title="No products found" message="Add your first product to start selling." actionLabel="Add product" onAction={() => navigate('/admin/products/new')} />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400 dark:border-slate-800">
                    <th className="px-5 py-3 font-semibold">Product</th>
                    <th className="px-5 py-3 font-semibold">Price</th>
                    <th className="px-5 py-3 font-semibold">Stock</th>
                    <th className="px-5 py-3 font-semibold">Rating</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {products.map((p) => (
                    <tr key={p._id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <img src={p.images?.[0]} alt={p.name} className="h-11 w-11 rounded-lg object-cover" />
                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate font-semibold text-slate-800 dark:text-slate-100">{p.name}</p>
                            <p className="text-xs text-slate-400">{p.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">{formatINR(finalPrice(p))}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => adjustStock(p._id, 1, 'reduce')} className="rounded-lg border border-slate-200 p-1 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800" aria-label="Reduce stock">
                            <Minus size={12} />
                          </button>
                          <span className={`min-w-8 text-center text-sm font-bold ${p.stock === 0 ? 'text-rose-500' : p.stock <= 5 ? 'text-amber-600' : 'text-slate-900 dark:text-white'}`}>{p.stock}</span>
                          <button onClick={() => adjustStock(p._id, 1, 'add')} className="rounded-lg border border-slate-200 p-1 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800" aria-label="Add stock">
                            <Plus size={12} />
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{p.rating ? `${p.rating} ★` : '—'}</td>
                      <td className="px-5 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${p.isActive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                          {p.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1">
                          <Link to={`/admin/products/${p._id}/edit`} className="rounded-lg p-2 text-slate-400 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-slate-800" aria-label="Edit product">
                            <Pencil size={15} />
                          </Link>
                          <button onClick={() => handleDelete(p._id, p.name)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-slate-800" aria-label="Delete product">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="mt-5">
            <Pagination page={page} pages={pagination.pages} onPage={setPage} />
          </div>
        </>
      )}
    </div>
  );
}
