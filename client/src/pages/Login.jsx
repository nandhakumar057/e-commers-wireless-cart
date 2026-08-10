import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { ShoppingBag, Eye, EyeOff, LogIn } from 'lucide-react';
import { loginUser } from '../store/slices/authSlice.js';
import { addToast } from '../store/slices/uiSlice.js';
import { ButtonLoader } from '../components/Loader.jsx';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  const from = location.state?.from || '/';

  const onSubmit = async (data) => {
    setLoading(true);
    const res = await dispatch(loginUser(data));
    setLoading(false);
    if (res.success) {
      dispatch(addToast({ type: 'success', message: `Welcome back!` }));
      navigate(from, { replace: true });
    } else {
      dispatch(addToast({ type: 'error', message: res.message }));
    }
  };

  const fillDemo = () => {
    setValue('email', 'demo@shopsphere.com');
    setValue('password', 'Demo@123');
  };

  const inputCls = (hasError) =>
    `w-full rounded-xl border bg-white px-4 py-3 pl-11 text-sm outline-none transition-all focus:ring-2 ${
      hasError
        ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-200 dark:border-rose-500/50'
        : 'border-slate-200 focus:border-brand-400 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900'
    } dark:focus:ring-brand-500/20`;

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-12">
      <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-brand-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-accent-400/15 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-2xl shadow-slate-300/40 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-none">
          <div className="mb-8 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent-600 text-white shadow-xl shadow-brand-500/30">
              <ShoppingBag size={26} />
            </span>
            <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Welcome back</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Log in to continue shopping with ShopSphere</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Email</label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="you@example.com"
                  {...register('email', { required: 'Email is required' })}
                  className={inputCls(errors.email)}
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  {...register('password', { required: 'Password is required' })}
                  className={`${inputCls(errors.password)} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-rose-500">{errors.password.message}</p>}
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <input type="checkbox" className="h-4 w-4 rounded accent-brand-600" /> Remember me
            </label>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 py-3.5 text-sm font-bold text-white shadow-xl shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:shadow-2xl disabled:opacity-60"
            >
              {loading ? <ButtonLoader label="Logging in…" /> : (<><LogIn size={17} /> Log in</>)}
            </button>
          </form>

          <button
            onClick={fillDemo}
            className="mt-4 w-full rounded-xl border border-dashed border-brand-300 bg-brand-50/50 py-2.5 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-100 dark:border-brand-500/40 dark:bg-brand-500/5 dark:text-brand-300 dark:hover:bg-brand-500/10"
          >
            ✨ Use demo account (demo@shopsphere.com / Demo@123)
          </button>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            New to ShopSphere?{' '}
            <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
              Create an account
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
