import { supabase, isSupabaseConfigured } from './supabaseClient';
import { MOCK_USERS } from '../utils/mockData';

export const authService = {
  async register({ email, password, fullName, role = 'customer' }) {
    if (!isSupabaseConfigured) {
      const newUser = {
        id: 'usr-' + Date.now(),
        email,
        full_name: fullName,
        role,
        created_at: new Date().toISOString(),
      };
      localStorage.setItem('auracart_mock_user', JSON.stringify(newUser));
      return { user: newUser, session: { access_token: 'mock-token' }, error: null };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role,
        },
      },
    });

    if (error) return { user: null, session: null, error: error.message };

    // Fetch user profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    return { user: profile || data.user, session: data.session, error: null };
  },

  async login({ email, password }) {
    if (!isSupabaseConfigured) {
      let matchedUser = MOCK_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (!matchedUser) {
        matchedUser = {
          id: 'usr-' + Date.now(),
          email,
          full_name: email.split('@')[0],
          role: email.includes('admin') ? 'admin' : 'customer',
          created_at: new Date().toISOString(),
        };
      }
      localStorage.setItem('auracart_mock_user', JSON.stringify(matchedUser));
      return { user: matchedUser, session: { access_token: 'mock-token' }, error: null };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) return { user: null, session: null, error: error.message };

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    return { user: profile || data.user, session: data.session, error: null };
  },

  async logout() {
    if (!isSupabaseConfigured) {
      localStorage.removeItem('auracart_mock_user');
      return { error: null };
    }
    const { error } = await supabase.auth.signOut();
    return { error: error ? error.message : null };
  },

  async resetPassword(email) {
    if (!isSupabaseConfigured) {
      return { message: 'Password reset link simulated for ' + email, error: null };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error: error ? error.message : null };
  },

  async getCurrentUser() {
    if (!isSupabaseConfigured) {
      const stored = localStorage.getItem('auracart_mock_user');
      return stored ? JSON.parse(stored) : null;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    return profile || user;
  },

  async updateProfile(userId, updates) {
    if (!isSupabaseConfigured) {
      const current = await this.getCurrentUser();
      const updated = { ...current, ...updates };
      localStorage.setItem('auracart_mock_user', JSON.stringify(updated));
      return { data: updated, error: null };
    }

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    return { data, error: error ? error.message : null };
  }
};
