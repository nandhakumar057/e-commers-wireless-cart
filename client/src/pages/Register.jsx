import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { ShoppingBag, Eye, EyeOff, UserPlus } from 'lucide-react';
import { registerUser } from '../store/slices/authSlice.js';
import { addToast } from '../store/slices/uiSlice.js';
import { ButtonLoader } from '../components/Loader.jsx';

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch('password', '');

  const onSubmit = async (data) => {
    setLoading(true);
    const res = await dispatch(
      registerUser({ name: data.name, email: data.email, mobile: data.mobile, password: data.password })
    );
    setLoading(false);
    if (res.success) {
      dispatch(addToast({ type: 'success', message: 'Account created — welcome to ShopSphere! 🎉' }));
      navigate('/', { replace: true });
    } else {
      dispatch(addToast({ type: 'error', message: res.message }));
    }
  };

  const inputCls = (hasError) =>
    `w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition-all focus:ring-2 ${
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
            <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Create your account</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Join thousands of happy shoppers</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Full name</label>
              <input
                type="text"
                placeholder="John Doe"
                {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Name too short' } })}
                className={inputCls(errors.name)}
              />
              {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } })}
                className={inputCls(errors.email)}
              />
              {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Mobile number</label>
              <input
                type="tel"
                placeholder="+91 98765 43210"
                {...register('mobile', {
                  required: 'Mobile is required',
                  pattern: { value: /^[+]?[\d\s-]{8,15}$/, message: 'Invalid mobile number' },
                })}
                className={inputCls(errors.mobile)}
              />
              {errors.mobile && <p className="mt-1 text-xs text-rose-500">{errors.mobile.message}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min 8 characters with letters & numbers"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 8, message: 'Must be at least 8 characters' },
                    pattern: { value: /(?=.*[A-Za-z])(?=.*[0-9])/, message: 'Must include letters and numbers' },
                  })}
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

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Confirm password</label>
              <input
                type="password"
                placeholder="Repeat password"
                {...register('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: (v) => v === password || 'Passwords do not match',
                })}
                className={inputCls(errors.confirmPassword)}
              />
              {errors.confirmPassword && <p className="mt-1 text-xs text-rose-500">{errors.confirmPassword.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 py-3.5 text-sm font-bold text-white shadow-xl shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:shadow-2xl disabled:opacity-60"
            >
              {loading ? <ButtonLoader label="Creating account…" /> : (<><UserPlus size={17} /> Create account</>)}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
              Log in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
