import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { ChevronLeft, Plus, X, UploadCloud, Save } from 'lucide-react';
import { productAPI, categoryAPI } from '../../api/index.js';
import { addToast } from '../../store/slices/uiSlice.js';
import { PageLoader, ButtonLoader } from '../../components/Loader.jsx';

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [imageUrls, setImageUrls] = useState([]);
  const [files, setFiles] = useState([]);
  const [specs, setSpecs] = useState([{ key: '', value: '' }]);
  const [variants, setVariants] = useState([{ name: '', value: '', priceAdjustment: 0, stockAdjustment: 0, sku: '' }]);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm();

  useEffect(() => {
    categoryAPI.list(true).then(({ data }) => setCategories(data.categories));
  }, []);

  useEffect(() => {
    if (isEdit) {
      productAPI.get(id).then(({ data }) => {
        const p = data.product;
        reset({
          name: p.name,
          description: p.description,
          category: p.category?._id,
          brand: p.brand,
          price: p.price,
          discountPrice: p.discountPrice ?? '',
          stock: p.stock,
          sku: p.sku || '',
          isFeatured: p.isFeatured,
          isActive: p.isActive,
        });
        setImageUrls(p.images || []);
        const specEntries = Object.entries(p.specifications || {});
        setSpecs(specEntries.length ? specEntries.map(([key, value]) => ({ key, value })) : [{ key: '', value: '' }]);
        setVariants(p.variants?.length ? p.variants.map((v) => ({ ...v })) : [{ name: '', value: '', priceAdjustment: 0, stockAdjustment: 0, sku: '' }]);
        setLoading(false);
      }).catch(() => {
        dispatch(addToast({ type: 'error', message: 'Product not found.' }));
        navigate('/admin/products');
      });
    }
  }, [id, isEdit, reset, dispatch, navigate]);

  const price = watch('price');
  const discountPrice = watch('discountPrice');

  const onFilesChange = (e) => {
    setFiles((prev) => [...prev, ...Array.from(e.target.files || [])]);
    e.target.value = '';
  };

  const buildSpecs = () => {
    const obj = {};
    specs.forEach((s) => {
      if (s.key.trim() && s.value.trim()) obj[s.key.trim()] = s.value.trim();
    });
    return obj;
  };

  const onSubmit = async (data) => {
    if (discountPrice !== '' && Number(discountPrice) >= Number(price)) {
      dispatch(addToast({ type: 'error', message: 'Discount price must be less than the regular price.' }));
      return;
    }
    setSaving(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') formData.append(k, v);
      });
      imageUrls.forEach((u) => formData.append('images', u));
      files.forEach((f) => formData.append('images', f));
      formData.append('specifications', JSON.stringify(buildSpecs()));
      formData.append('variants', JSON.stringify(variants.filter((v) => v.name && v.value)));

      if (isEdit) {
        await productAPI.update(id, formData);
        dispatch(addToast({ type: 'success', message: 'Product updated!' }));
      } else {
        const res = await productAPI.create(formData);
        dispatch(addToast({ type: 'success', message: 'Product created!' }));
        navigate(`/admin/products/${res.data.product._id}/edit`, { replace: true });
      }
    } catch (err) {
      const detail = err.response?.data?.details?.[0]?.message;
      dispatch(addToast({ type: 'error', message: detail || err.response?.data?.message || 'Save failed.' }));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader label="Loading product…" />;

  const inputCls = (hasError) =>
    `w-full rounded-xl border bg-white px-4 py-2.5 text-sm outline-none transition-all focus:ring-2 ${
      hasError
        ? 'border-rose-300 focus:ring-rose-200 dark:border-rose-500/50'
        : 'border-slate-200 focus:border-brand-400 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900'
    } dark:focus:ring-brand-500/20`;

  return (
    <div>
      <Link to="/admin/products" className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
        <ChevronLeft size={16} /> Back to products
      </Link>
      <h1 className="mb-6 font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        {isEdit ? 'Edit product' : 'Add product'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {/* Basic info */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 font-display text-base font-bold text-slate-900 dark:text-white">Basic information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">Product name *</label>
                <input {...register('name', { required: 'Required', minLength: 2 })} className={inputCls(errors.name)} placeholder="e.g. Aurora Wireless Earbuds" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">Description *</label>
                <textarea {...register('description', { required: 'Required', minLength: 10 })} rows={3} className={`${inputCls(errors.description)} resize-none`} placeholder="Product description…" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">Category *</label>
                <select {...register('category', { required: 'Required' })} className={inputCls(errors.category)}>
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">Brand</label>
                <input {...register('brand')} className={inputCls(false)} placeholder="e.g. SoundWave" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">Price (₹) *</label>
                <input type="number" min="0" step="any" {...register('price', { required: 'Required', min: 1 })} className={inputCls(errors.price)} placeholder="2999" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">Discount price (₹)</label>
                <input type="number" min="0" step="any" {...register('discountPrice')} className={inputCls(false)} placeholder="1999" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">Stock quantity *</label>
                <input type="number" min="0" {...register('stock', { required: 'Required', min: 0 })} className={inputCls(errors.stock)} placeholder="100" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">SKU</label>
                <input {...register('sku')} className={inputCls(false)} placeholder="SS-XXXX" />
              </div>
            </div>
          </section>

          {/* Images */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 font-display text-base font-bold text-slate-900 dark:text-white">Product images</h2>
            <div className="flex flex-wrap gap-3">
              {imageUrls.map((url, i) => (
                <div key={i} className="group relative">
                  <img src={url} alt={`Image ${i + 1}`} className="h-24 w-24 rounded-xl object-cover" />
                  <button
                    type="button"
                    onClick={() => setImageUrls((prev) => prev.filter((_, x) => x !== i))}
                    className="absolute -right-2 -top-2 rounded-full bg-rose-500 p-1 text-white shadow-lg transition-transform hover:scale-110"
                    aria-label="Remove image"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              {files.map((f, i) => (
                <div key={`f${i}`} className="group relative">
                  <img src={URL.createObjectURL(f)} alt={f.name} className="h-24 w-24 rounded-xl object-cover" />
                  <button
                    type="button"
                    onClick={() => setFiles((prev) => prev.filter((_, x) => x !== i))}
                    className="absolute -right-2 -top-2 rounded-full bg-rose-500 p-1 text-white shadow-lg transition-transform hover:scale-110"
                    aria-label="Remove image"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 text-slate-400 transition-colors hover:border-brand-400 hover:text-brand-600 dark:border-slate-700">
                <UploadCloud size={20} />
                <span className="text-[10px] font-semibold">Upload</span>
                <input type="file" accept="image/*" multiple className="hidden" onChange={onFilesChange} />
              </label>
            </div>
          </section>

          {/* Specifications */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 font-display text-base font-bold text-slate-900 dark:text-white">Specifications</h2>
            <div className="space-y-2.5">
              {specs.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    value={s.key}
                    onChange={(e) => setSpecs((prev) => prev.map((x, xi) => (xi === i ? { ...x, key: e.target.value } : x)))}
                    placeholder="Label (e.g. Warranty)"
                    className={inputCls(false)}
                  />
                  <input
                    value={s.value}
                    onChange={(e) => setSpecs((prev) => prev.map((x, xi) => (xi === i ? { ...x, value: e.target.value } : x)))}
                    placeholder="Value (e.g. 1 year)"
                    className={inputCls(false)}
                  />
                  {specs.length > 1 && (
                    <button type="button" onClick={() => setSpecs((prev) => prev.filter((_, x) => x !== i))} className="rounded-lg px-2 text-slate-400 hover:text-rose-500" aria-label="Remove spec">
                      <X size={15} />
                    </button>
                  )}
                </div>
              ))}
              <button type="button" onClick={() => setSpecs((prev) => [...prev, { key: '', value: '' }])} className="flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
                <Plus size={14} /> Add specification
              </button>
            </div>
          </section>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 font-display text-base font-bold text-slate-900 dark:text-white">Status</h2>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-3.5 dark:border-slate-700">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Featured</span>
              <input type="checkbox" {...register('isFeatured')} className="h-5 w-5 accent-brand-600" />
            </label>
            <label className="mt-2.5 flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-3.5 dark:border-slate-700">
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Active (visible)</span>
              <input type="checkbox" {...register('isActive')} className="h-5 w-5 accent-brand-600" />
            </label>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 font-display text-base font-bold text-slate-900 dark:text-white">Variants</h2>
            <div className="space-y-2.5">
              {variants.map((v, i) => (
                <div key={i} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                  <div className="flex gap-2">
                    <input
                      value={v.name}
                      onChange={(e) => setVariants((prev) => prev.map((x, xi) => (xi === i ? { ...x, name: e.target.value } : x)))}
                      placeholder="Type (e.g. Color)"
                      className={`${inputCls(false)} !px-3 !py-1.5 text-xs`}
                    />
                    <input
                      value={v.value}
                      onChange={(e) => setVariants((prev) => prev.map((x, xi) => (xi === i ? { ...x, value: e.target.value } : x)))}
                      placeholder="Value (e.g. Black)"
                      className={`${inputCls(false)} !px-3 !py-1.5 text-xs`}
                    />
                    {variants.length > 1 && (
                      <button type="button" onClick={() => setVariants((prev) => prev.filter((_, x) => x !== i))} className="text-slate-400 hover:text-rose-500" aria-label="Remove variant">
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              <button type="button" onClick={() => setVariants((prev) => [...prev, { name: '', value: '', priceAdjustment: 0, stockAdjustment: 0, sku: '' }])} className="flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
                <Plus size={14} /> Add variant
              </button>
            </div>
          </section>

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 py-3.5 text-sm font-bold text-white shadow-xl shadow-brand-600/25 transition-all hover:-translate-y-0.5 disabled:opacity-60"
          >
            {saving ? <ButtonLoader label="Saving…" /> : (<><Save size={17} /> {isEdit ? 'Save changes' : 'Create product'}</>)}
          </button>
        </div>
      </form>
    </div>
  );
}
