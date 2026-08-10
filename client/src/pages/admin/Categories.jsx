import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2, Tag } from 'lucide-react';
import { categoryAPI } from '../../api/index.js';
import { addToast } from '../../store/slices/uiSlice.js';
import { PageLoader } from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition-all focus:border-brand-400 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-brand-500/20';

export default function AdminCategories() {
  const dispatch = useDispatch();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const load = async () => {
    setLoading(true);
    const { data } = await categoryAPI.list(true);
    setCategories(data.categories);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const onSubmit = async (form) => {
    try {
      if (editing) {
        await categoryAPI.update(editing, form);
        dispatch(addToast({ type: 'success', message: 'Category updated!' }));
      } else {
        await categoryAPI.create(form);
        dispatch(addToast({ type: 'success', message: 'Category created!' }));
      }
      setShowForm(false);
      setEditing(null);
      reset();
      load();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.response?.data?.message || 'Save failed.' }));
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try {
      await categoryAPI.remove(c._id);
      dispatch(addToast({ type: 'success', message: 'Category deleted.' }));
      load();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.response?.data?.message || 'Delete failed.' }));
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Categories</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Organize your catalog</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditing(null); reset(); }}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5"
        >
          <Plus size={16} /> Add category
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <div>
              <input {...register('name', { required: 'Name is required' })} placeholder="Category name" className={inputCls} />
              {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>}
            </div>
            <input {...register('image')} placeholder="Image URL (optional)" className={inputCls} />
            <div className="flex gap-2">
              <button className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700">{editing ? 'Update' : 'Create'}</button>
              <button type="button" onClick={() => { setShowForm(false); setEditing(null); reset(); }} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <PageLoader label="Loading categories…" />
      ) : categories.length === 0 ? (
        <EmptyState icon={Tag} title="No categories yet" message="Create categories to organize your products." actionLabel="Add category" onAction={() => { setShowForm(true); reset(); }} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <div key={c._id} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:-translate-y-0.5 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="relative h-32 overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img src={c.image || 'https://picsum.photos/seed/cat/400/200'} alt={c.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent" />
                <span className="absolute bottom-3 left-4 font-display text-lg font-bold text-white">{c.name}</span>
              </div>
              <div className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{c.productCount || 0} products</p>
                  <span className={`text-xs font-semibold ${c.isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>{c.isActive ? 'Active' : 'Inactive'}</span>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setEditing(c._id); setShowForm(true); reset({ name: c.name, image: c.image }); }} className="rounded-lg p-2 text-slate-400 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-slate-800" aria-label="Edit category">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => remove(c)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-slate-800" aria-label="Delete category">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
