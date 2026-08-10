import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { User, KeyRound, MapPin, Package, Heart, Plus, Pencil, Trash2, Check, Star } from 'lucide-react';
import { userAPI, authAPI } from '../api/index.js';
import { setUser } from '../store/slices/authSlice.js';
import { addToast } from '../store/slices/uiSlice.js';
import { logoutUser } from '../store/slices/authSlice.js';

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'password', label: 'Password', icon: KeyRound },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
];

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition-all focus:border-brand-400 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-brand-500/20';

export default function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const [tab, setTab] = useState('profile');
  const [addresses, setAddresses] = useState([]);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const { register: regP, handleSubmit: submitP, reset: resetP } = useForm();
  const { register: regAddr, handleSubmit: submitAddr, reset: resetAddr } = useForm();
  const { register: regPass, handleSubmit: submitPass, reset: resetPass } = useForm();

  useEffect(() => {
    resetP({ name: user?.name || '', mobile: user?.mobile || '' });
    userAPI.addresses().then(({ data }) => setAddresses(data.addresses));
  }, [user, resetP]);

  const onSaveProfile = async (data) => {
    setSaving(true);
    try {
      const res = await authAPI.updateProfile(data);
      dispatch(setUser(res.data.user));
      dispatch(addToast({ type: 'success', message: 'Profile updated!' }));
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.response?.data?.message || 'Update failed.' }));
    } finally {
      setSaving(false);
    }
  };

  const onChangePassword = async (data) => {
    try {
      await authAPI.changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      dispatch(addToast({ type: 'success', message: 'Password changed. Please log in again.' }));
      await dispatch(logoutUser());
      navigate('/login');
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.response?.data?.message || 'Password change failed.' }));
    }
  };

  const onSaveAddress = async (data) => {
    try {
      if (editing) {
        const { data: res } = await userAPI.updateAddress(editing, data);
        setAddresses((prev) => prev.map((a) => (a._id === editing ? res.address : a)));
      } else {
        const { data: res } = await userAPI.addAddress({ ...data, isDefault: addresses.length === 0 });
        setAddresses((prev) => [res.address, ...prev]);
      }
      setEditing(null);
      resetAddr();
      dispatch(addToast({ type: 'success', message: 'Address saved!' }));
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.response?.data?.message || 'Could not save address.' }));
    }
  };

  const onDeleteAddress = async (id) => {
    if (!window.confirm('Delete this address?')) return;
    await userAPI.deleteAddress(id);
    setAddresses((prev) => prev.filter((a) => a._id !== id));
    dispatch(addToast({ type: 'info', message: 'Address deleted.' }));
  };

  const onSetDefault = async (id) => {
    await userAPI.setDefaultAddress(id);
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a._id === id })));
    dispatch(addToast({ type: 'success', message: 'Default address updated.' }));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header card */}
      <div className="rounded-3xl bg-gradient-to-r from-brand-700 via-brand-600 to-accent-600 p-6 text-white shadow-2xl shadow-brand-700/20 sm:p-8">
        <div className="flex flex-wrap items-center gap-5">
          <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/20 text-3xl font-extrabold backdrop-blur">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{user?.name}</h1>
            <p className="mt-1 text-sm text-brand-100">{user?.email} · {user?.mobile}</p>
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider">
              <Star size={11} className="fill-amber-300 text-amber-300" /> {user?.role}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
        {/* Sidebar */}
        <div className="flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900 lg:flex-col lg:overflow-visible">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors lg:w-full ${
                tab === t.id
                  ? 'bg-gradient-to-r from-brand-600 to-accent-600 text-white shadow-lg shadow-brand-600/25'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <t.icon size={16} /> {t.label}
            </button>
          ))}
          <div className="my-1 hidden border-t border-slate-100 lg:block dark:border-slate-800" />
          {[
            { icon: Package, label: 'My Orders', to: '/orders' },
            { icon: Heart, label: 'Wishlist', to: '/wishlist' },
          ].map((l) => (
            <Link key={l.label} to={l.to} className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
              <l.icon size={16} /> {l.label}
            </Link>
          ))}
        </div>

        {/* Content */}
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          {/* Profile tab */}
          {tab === 'profile' && (
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Personal information</h2>
              <form onSubmit={submitP(onSaveProfile)} className="mt-5 max-w-md space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">Full name</label>
                  <input {...regP('name', { required: true })} className={inputCls} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">Email (cannot change)</label>
                  <input value={user?.email} disabled className={`${inputCls} opacity-50`} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">Mobile</label>
                  <input {...regP('mobile', { required: true })} className={inputCls} />
                </div>
                <button disabled={saving} className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-700 disabled:opacity-50">
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
              </form>
            </div>
          )}

          {/* Password tab */}
          {tab === 'password' && (
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Change password</h2>
              <form onSubmit={submitPass(onChangePassword)} className="mt-5 max-w-md space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">Current password</label>
                  <input type="password" {...regPass('currentPassword', { required: true })} className={inputCls} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">New password</label>
                  <input type="password" {...regPass('newPassword', { required: true, minLength: 8 })} className={inputCls} placeholder="Min 8 characters" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">Confirm new password</label>
                  <input type="password" {...regPass('confirm', { required: true })} className={inputCls} />
                </div>
                <button className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-700">Update password</button>
                <p className="text-xs text-slate-400">You'll be logged out and need to sign in again with your new password.</p>
              </form>
            </div>
          )}

          {/* Addresses tab */}
          {tab === 'addresses' && (
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Saved addresses</h2>
                <button
                  onClick={() => { setEditing(null); resetAddr(); }}
                  className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
                >
                  <Plus size={14} /> Add address
                </button>
              </div>

              {(editing || addresses.length === 0) && (
                <form onSubmit={submitAddr(onSaveAddress)} className="mt-5 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-2 dark:border-slate-700 dark:bg-slate-800/50">
                  <input {...regAddr('fullName', { required: true })} placeholder="Full name" className={`${inputCls} sm:col-span-2`} />
                  <input {...regAddr('mobile', { required: true })} placeholder="Mobile" className={inputCls} />
                  <input {...regAddr('postalCode', { required: true })} placeholder="Postal code" className={inputCls} />
                  <input {...regAddr('line1', { required: true })} placeholder="Address line 1" className={`${inputCls} sm:col-span-2`} />
                  <input {...regAddr('line2')} placeholder="Address line 2 (optional)" className={`${inputCls} sm:col-span-2`} />
                  <input {...regAddr('city', { required: true })} placeholder="City" className={inputCls} />
                  <input {...regAddr('state', { required: true })} placeholder="State" className={inputCls} />
                  <div className="sm:col-span-2">
                    <button className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700">{editing ? 'Update address' : 'Save address'}</button>
                    {editing && (
                      <button type="button" onClick={() => setEditing(null)} className="ml-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
                    )}
                  </div>
                </form>
              )}

              <div className="mt-5 space-y-3">
                {addresses.map((a) => (
                  <div key={a._id} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {a.fullName} {a.isDefault && <span className="ml-1.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">DEFAULT</span>}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                          {a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} {a.postalCode}, {a.country}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {!a.isDefault && (
                          <button onClick={() => onSetDefault(a._id)} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-slate-800" title="Set as default">
                            <Check size={13} /> Set default
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setEditing(a._id);
                            resetAddr(a);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-slate-800"
                          aria-label="Edit address"
                        >
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => onDeleteAddress(a._id)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-slate-800" aria-label="Delete address">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {addresses.length === 0 && !editing && <p className="text-sm text-slate-400">No saved addresses yet.</p>}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
