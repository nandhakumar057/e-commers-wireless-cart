import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNotification } from '../contexts/NotificationContext';
import { authService } from '../services/authService';
import { User, Mail, Phone, Shield, KeyRound, Save } from 'lucide-react';

const Profile = () => {
  const { user, role } = useAuth();
  const { addNotification } = useNotification();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '+91 98765 43210');
  const [isSaving, setIsSaving] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    const res = await authService.updateProfile(user?.id, {
      full_name: fullName,
      phone,
    });

    setIsSaving(false);
    if (res.error) {
      addNotification(res.error, 'error');
    } else {
      addNotification('Profile updated successfully!', 'success');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Account Settings</h1>
        <p className="text-xs text-slate-400">Manage your profile credentials and personal contact details</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Profile Card */}
        <div className="md:col-span-4 glass-panel p-6 rounded-2xl text-center space-y-4">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-400 text-white font-extrabold text-3xl flex items-center justify-center mx-auto shadow-xl">
            {user?.full_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">{user?.full_name || 'Valued Customer'}</h3>
            <p className="text-xs text-slate-400">{user?.email}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold uppercase tracking-wider border border-brand-500/30">
            <Shield className="w-3.5 h-3.5" /> {role} Account
          </span>
        </div>

        {/* Edit Form */}
        <div className="md:col-span-8 glass-panel p-6 rounded-2xl">
          <form onSubmit={handleUpdate} className="space-y-6">
            <h3 className="text-base font-bold text-white pb-3 border-b border-slate-800">
              Personal Information
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Full Name</label>
                <div className="relative flex items-center">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Email Address</label>
                <div className="relative flex items-center opacity-60">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5" />
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 cursor-not-allowed"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">Email cannot be modified directly.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Contact Phone</label>
                <div className="relative flex items-center">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3.5" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl transition-all shadow-md"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving Changes...' : 'Save Profile'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
