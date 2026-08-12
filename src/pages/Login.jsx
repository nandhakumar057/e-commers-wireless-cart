import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useNotification } from '../contexts/NotificationContext';
import { Mail, Lock, LogIn, ArrowRight } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading, error, clearError } = useAuth();
  const { addNotification } = useNotification();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();

    const result = await login({ email, password });
    if (!result.error) {
      addNotification('Signed in successfully!', 'success');
      navigate(from, { replace: true });
    } else {
      addNotification(result.payload || 'Invalid email or password credentials', 'error');
    }
  };

  return (
    <div className="space-y-6 text-slate-100">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-extrabold text-white">Welcome Back</h2>
        <p className="text-xs text-slate-400">Sign in to your AuraCart account</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">Email Address</label>
          <div className="relative flex items-center">
            <Mail className="w-4 h-4 text-slate-500 absolute left-3.5" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@auracart.com"
              required
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-semibold text-slate-400">Password</label>
            <Link to="/forgot-password" className="text-xs text-brand-400 hover:underline font-semibold">
              Forgot password?
            </Link>
          </div>
          <div className="relative flex items-center">
            <Lock className="w-4 h-4 text-slate-500 absolute left-3.5" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-brand-600/30 flex items-center justify-center gap-2"
        >
          <LogIn className="w-4 h-4" />
          <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
        </button>
      </form>

      {/* Demo Credentials Quick-Fill Helpers */}
      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-2 text-xs">
        <p className="font-semibold text-slate-300">Instant Demo Login Accounts:</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setEmail('customer@auracart.com');
              setPassword('password123');
            }}
            className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-[11px] font-semibold text-brand-300 transition-colors"
          >
            Customer Demo
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail('admin@auracart.com');
              setPassword('admin123');
            }}
            className="flex-1 py-1.5 bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-500/30 rounded-lg text-[11px] font-semibold text-indigo-300 transition-colors"
          >
            Admin Portal Demo
          </button>
        </div>
      </div>

      <p className="text-center text-xs text-slate-400">
        Don't have an account yet?{' '}
        <Link to="/register" className="text-brand-400 hover:underline font-bold">
          Register here
        </Link>
      </p>
    </div>
  );
};

export default Login;
