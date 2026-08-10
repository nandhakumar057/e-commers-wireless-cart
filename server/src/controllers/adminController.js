import { supabase } from '../config/supabase.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { mapOrder, mapUser, mapCategory } from '../utils/transformers.js';

const count = async (table, filter = null) => {
  let q = supabase.from(table).select('id', { count: 'exact', head: true });
  if (filter) q = filter(q);
  const { count } = await q;
  return count || 0;
};

// ---------------------------------------------------------------- Dashboard stats
export const getDashboardStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [ordersRes, totalUsers, totalProducts, lowStock] = await Promise.all([
    supabase.from('orders').select('total, payment_status, order_status, created_at'),
    count('users', (q) => q.eq('role', 'customer')),
    count('products'),
    count('products', (q) => q.lte('stock', 5)),
  ]);

  const orders = ordersRes.data || [];
  const paid = orders.filter((o) => o.payment_status === 'paid' && o.order_status !== 'cancelled');

  const sumIn = (rows, from, to) =>
    rows
      .filter((o) => {
        const d = new Date(o.created_at);
        return (!from || d >= from) && (!to || d < to);
      })
      .reduce((s, o) => s + Number(o.total), 0);

  const totalRevenue = paid.reduce((s, o) => s + Number(o.total), 0);
  const monthRevenue = sumIn(paid, startOfMonth, null);
  const lastMonthRevenue = sumIn(paid, lastMonthStart, startOfMonth);
  const monthGrowth = lastMonthRevenue ? Math.round(((monthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100) : 100;

  res.json({
    success: true,
    stats: {
      totalRevenue,
      totalOrders: orders.length,
      totalUsers,
      totalProducts,
      monthRevenue,
      monthOrders: orders.filter((o) => new Date(o.created_at) >= startOfMonth).length,
      monthGrowth,
      pendingOrders: orders.filter((o) => o.order_status === 'pending').length,
      lowStock,
    },
  });
});

// ---------------------------------------------------------------- Sales analytics
export const getAnalytics = asyncHandler(async (req, res) => {
  const { days = 30 } = req.query;
  const since = new Date();
  since.setDate(since.getDate() - Number(days));

  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .gte('created_at', since.toISOString());
  const allOrders = orders || [];
  const paid = allOrders.filter((o) => o.payment_status === 'paid' && o.order_status !== 'cancelled');

  // Sales over time (grouped by day, UTC)
  const salesMap = new Map();
  paid.forEach((o) => {
    const day = new Date(o.created_at).toISOString().slice(0, 10);
    const entry = salesMap.get(day) || { _id: day, revenue: 0, orders: 0 };
    entry.revenue += Number(o.total);
    entry.orders += 1;
    salesMap.set(day, entry);
  });
  const salesOverTime = [...salesMap.values()].sort((a, b) => (a._id < b._id ? -1 : 1));

  // Category revenue + top products
  const productIds = new Set();
  const catRevenue = new Map();
  paid.forEach((o) => {
    (o.items || []).forEach((i) => {
      productIds.add(i.product);
      const key = `cat:${i.product}`;
      catRevenue.set(key, (catRevenue.get(key) || 0) + i.price * i.quantity);
    });
  });

  const { data: products } = productIds.size
    ? await supabase.from('products').select('id, name, category_id, price, images, sold_count').in('id', [...productIds])
    : { data: [] };
  const pmap = Object.fromEntries((products || []).map((p) => [p.id, p]));

  const catIds = new Set((products || []).map((p) => p.category_id).filter(Boolean));
  const { data: categories } = catIds.size
    ? await supabase.from('categories').select('id, name').in('id', [...catIds])
    : { data: [] };
  const cmap = Object.fromEntries((categories || []).map((c) => [c.id, c.name]));

  const categoryRevenueMap = new Map();
  catRevenue.forEach((rev, key) => {
    const productId = key.replace('cat:', '');
    const catName = cmap[pmap[productId]?.category_id] || 'Other';
    categoryRevenueMap.set(catName, (categoryRevenueMap.get(catName) || 0) + rev);
  });
  const categorySales = [...categoryRevenueMap.entries()]
    .map(([_id, revenue]) => ({ _id, revenue }))
    .sort((a, b) => b.revenue - a.revenue);

  const { data: topProducts } = await supabase
    .from('products')
    .select('name, sold_count, price, images')
    .gt('sold_count', 0)
    .order('sold_count', { ascending: false })
    .limit(5);

  const statusCounts = {};
  allOrders.forEach((o) => {
    statusCounts[o.order_status] = (statusCounts[o.order_status] || 0) + 1;
  });

  const recentRows = [...allOrders]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 8);
  const userIds = [...new Set(recentRows.map((o) => o.user_id))];
  const { data: users } = userIds.length
    ? await supabase.from('users').select('id, name').in('id', userIds)
    : { data: [] };
  const umap = Object.fromEntries((users || []).map((u) => [u.id, u]));

  res.json({
    success: true,
    analytics: {
      salesOverTime,
      categorySales,
      topProducts: topProducts || [],
      statusCounts,
      recentOrders: recentRows.map((o) => mapOrder(o, umap[o.user_id])),
    },
  });
});

// ---------------------------------------------------------------- User management
export const getUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = 10;
  const from = (page - 1) * limit;
  const { search } = req.query;

  let q = supabase.from('users').select('*', { count: 'exact' });
  if (search) {
    const s = String(search).replace(/[,%()']/g, ' ').trim();
    if (s) q = q.or(`name.ilike.%${s}%,email.ilike.%${s}%`);
  }
  q = q.order('created_at', { ascending: false }).range(from, from + limit - 1);

  const { data, count, error } = await q;
  if (error) throw error;

  // Order counts + spend per user
  const { data: orders } = await supabase.from('orders').select('user_id, total');
  const countMap = {};
  (orders || []).forEach((o) => {
    countMap[o.user_id] = countMap[o.user_id] || { count: 0, spent: 0 };
    countMap[o.user_id].count += 1;
    countMap[o.user_id].spent += Number(o.total);
  });

  res.json({
    success: true,
    users: (data || []).map((u) => ({
      ...mapUser(u),
      orderCount: countMap[u.id]?.count || 0,
      totalSpent: countMap[u.id]?.spent || 0,
    })),
    pagination: { page, limit, total: count || 0, pages: Math.ceil((count || 0) / limit) },
  });
});

export const updateUserStatus = asyncHandler(async (req, res, next) => {
  const { data: user } = await supabase.from('users').select('*').eq('id', req.params.id).maybeSingle();
  if (!user) return next(new AppError('User not found.', 404));
  if (String(user.id) === String(req.user.id)) {
    return next(new AppError('You cannot change your own status.', 400));
  }

  const patch = {};
  if (req.body.isActive !== undefined) patch.is_active = Boolean(req.body.isActive);
  if (req.body.role !== undefined) {
    if (!['customer', 'admin'].includes(req.body.role)) {
      return next(new AppError('Invalid role.', 400));
    }
    patch.role = req.body.role;
  }

  const { data: updated, error } = await supabase
    .from('users')
    .update(patch)
    .eq('id', req.params.id)
    .select('*')
    .single();
  if (error) return next(new AppError(error.message, 400));
  res.json({ success: true, user: mapUser(updated) });
});

// ---------------------------------------------------------------- Dashboard extras
export const getDashboardExtras = asyncHandler(async (req, res) => {
  const [ordersRes, usersRes, categoriesRes] = await Promise.all([
    supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(6),
    supabase.from('users').select('id, name, email, avatar, created_at').order('created_at', { ascending: false }).limit(6),
    supabase.from('categories').select('*').order('sort_order', { ascending: true }),
  ]);

  const orders = ordersRes.data || [];
  const userIds = [...new Set(orders.map((o) => o.user_id))];
  const { data: users } = userIds.length
    ? await supabase.from('users').select('id, name').in('id', userIds)
    : { data: [] };
  const umap = Object.fromEntries((users || []).map((u) => [u.id, u]));

  res.json({
    success: true,
    recentOrders: orders.map((o) => mapOrder(o, umap[o.user_id])),
    recentUsers: (usersRes.data || []).map(mapUser),
    topCategories: (categoriesRes.data || []).map(mapCategory),
  });
});

// ---------------------------------------------------------------- Overview counts
export const adminOverview = asyncHandler(async (req, res) => {
  const [categories, coupons, pendingReviews] = await Promise.all([
    count('categories'),
    count('coupons'),
    count('reviews', (q) => q.eq('is_approved', false)),
  ]);
  res.json({ success: true, counts: { categories, coupons, pendingReviews } });
});
