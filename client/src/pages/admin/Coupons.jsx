import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { Plus, Pencil, Trash2, Ticket, Percent } from 'lucide-react';
import { couponAPI } from '../../api/index.js';
import { addToast } from '../../store/slices/uiSlice.js';
import { formatDate, formatINR } from '../../utils/helpers.js';
import { PageLoader } from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition-all focus:border-brand-400 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-brand-500/20';

const toDateInput = (iso) => (iso ? new Date(iso).toISOString().slice(0, 10) : '');

export default function AdminCoupons() {
  const dispatch = useDispatch();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm();
  const discountType = watch('discountType', 'percent');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await couponAPI.all();
      setCoupons(data.coupons);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
    reset({
      code: '',
      discountType: 'percent',
      discountValue: 10,
      minOrder: 0,
      maxDiscount: 0,
      expiryDate: '',
      usageLimit: 0,
      isActive: true,
      description: '',
    });
  };

  const openEdit = (c) => {
    setEditing(c._id);
    setShowForm(true);
    reset({
      code: c.code,
      discountType: c.discountType,
      discountValue: c.discountValue,
      minOrder: c.minOrder || 0,
      maxDiscount: c.maxDiscount || 0,
      expiryDate: toDateInput(c.expiryDate),
      usageLimit: c.usageLimit || 0,
      isActive: c.isActive,
      description: c.description || '',
    });
  };

  const onSubmit = async (form) => {
    try {
      if (editing) {
        await couponAPI.update(editing, form);
        dispatch(addToast({ type: 'success', message: 'Coupon updated!' }));
      } else {
        await couponAPI.create(form);
        dispatch(addToast({ type: 'success', message: 'Coupon created!' }));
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
    if (!window.confirm(`Delete coupon "${c.code}"?`)) return;
    try {
      await couponAPI.remove(c._id);
      dispatch(addToast({ type: 'success', message: 'Coupon deleted.' }));
      load();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.response?.data?.message || 'Delete failed.' }));
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Coupons</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Discount codes for your customers</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5"
        >
          <Plus size={16} /> Add coupon
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Code *</label>
              <input {...register('code', { required: 'Code is required', minLength: 3 })} placeholder="SAVE20" className={`${inputCls} uppercase`} />
              {errors.code && <p className="mt-1 text-xs text-rose-500">{errors.code.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Type</label>
              <select {...register('discountType')} className={inputCls}>
                <option value="percent">Percentage (%)</option>
                <option value="fixed">Fixed (₹)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                {discountType === 'percent' ? 'Discount % *' : 'Discount ₹ *'}
              </label>
              <input type="number" min="0" step="any" {...register('discountValue', { required: 'Required', min: 1 })} className={inputCls} />
              {errors.discountValue && <p className="mt-1 text-xs text-rose-500">{errors.discountValue.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Min. order (₹)</label>
              <input type="number" min="0" {...register('minOrder')} className={inputCls} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Max discount (₹, 0 = none)</label>
              <input type="number" min="0" {...register('maxDiscount')} className={inputCls} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Expiry date *</label>
              <input type="date" {...register('expiryDate', { required: 'Expiry date is required' })} className={inputCls} />
              {errors.expiryDate && <p className="mt-1 text-xs text-rose-500">{errors.expiryDate.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Usage limit (0 = unlimited)</label>
              <input type="number" min="0" {...register('usageLimit')} className={inputCls} />
            </div>
            <div className="flex items-end">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                <input type="checkbox" {...register('isActive')} className="h-4 w-4 accent-brand-600" /> Active
              </label>
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Description</label>
              <input {...register('description')} placeholder="e.g. 20% off orders above ₹2,000" className={inputCls} />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700">{editing ? 'Update coupon' : 'Create coupon'}</button>
            <button type="button" onClick={() => { setShowForm(false); setEditing(null); reset(); }} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <PageLoader label="Loading coupons…" />
      ) : coupons.length === 0 ? (
        <EmptyState icon={Ticket} title="No coupons yet" message="Create promo codes to drive sales." actionLabel="Add coupon" onAction={openCreate} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {coupons.map((c) => (
            <div key={c._id} className="group rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/15 to-accent-500/15 text-brand-600 dark:text-brand-400">
                    {c.discountType === 'percent' ? <Percent size={18} /> : <Ticket size={18} />}
                  </span>
                  <div>
                    <p className="font-mono text-base font-extrabold tracking-wide text-slate-900 dark:text-white">{c.code}</p>
                    <p className="text-xs text-slate-400">{c.usedCount || 0}/{c.usageLimit || '∞'} used</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(c)} className="rounded-lg p-2 text-slate-400 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-slate-800" aria-label="Edit coupon">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => remove(c)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-slate-800" aria-label="Delete coupon">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <p className="mt-4 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                {c.discountType === 'percent' ? `${c.discountValue}% OFF` : `${formatINR(c.discountValue)} OFF`}
                {c.maxDiscount > 0 && <span className="ml-1 text-xs font-semibold text-slate-400">(max {formatINR(c.maxDiscount)})</span>}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Min order {formatINR(c.minOrder || 0)} · Expires {formatDate(c.expiryDate)}
              </p>
              {c.description && <p className="mt-2 line-clamp-2 text-xs text-slate-400">{c.description}</p>}

              <div className="mt-4">
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${c.isActive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                  {c.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
