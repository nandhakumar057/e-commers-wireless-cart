import { supabase, isSupabaseConfigured } from './supabaseClient';
import { MOCK_ANALYTICS, MOCK_USERS, MOCK_ORDERS } from '../utils/mockData';

export const adminService = {
  async getDashboardStats() {
    if (!isSupabaseConfigured) {
      return { data: MOCK_ANALYTICS, error: null };
    }

    const [
      { count: productsCount },
      { count: usersCount },
      { count: ordersCount },
      { data: ordersData },
    ] = await Promise.all([
      supabase.from('products').select('*', { count: 'exact', head: true }),
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('orders').select('*', { count: 'exact', head: true }),
      supabase.from('orders').select('total_amount'),
    ]);

    const totalRevenue = ordersData?.reduce((sum, o) => sum + Number(o.total_amount || 0), 0) || 0;

    return {
      data: {
        total_revenue: totalRevenue,
        total_orders: ordersCount || 0,
        total_products: productsCount || 0,
        total_customers: usersCount || 0,
        revenue_by_month: MOCK_ANALYTICS.revenue_by_month,
        sales_by_category: MOCK_ANALYTICS.sales_by_category,
      },
      error: null,
    };
  },

  async getUsers() {
    if (!isSupabaseConfigured) {
      return { data: MOCK_USERS, error: null };
    }

    const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    return { data, error: error ? error.message : null };
  },

  async updateUserRole(userId, newRole) {
    if (!isSupabaseConfigured) {
      const match = MOCK_USERS.find((u) => u.id === userId);
      if (match) match.role = newRole;
      return { data: match, error: null };
    }

    const { data, error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId)
      .select()
      .single();

    return { data, error: error ? error.message : null };
  },

  async getAllOrders() {
    if (!isSupabaseConfigured) {
      const stored = localStorage.getItem('auracart_local_orders');
      const local = stored ? JSON.parse(stored) : [];
      return { data: [...local, ...MOCK_ORDERS], error: null };
    }

    const { data, error } = await supabase
      .from('orders')
      .select('*, profiles(full_name, email), order_items(*)')
      .order('created_at', { ascending: false });

    return { data, error: error ? error.message : null };
  }
};
