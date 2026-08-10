import { supabase } from '../config/supabase.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import Notification from '../utils/notify.js';
import {
  ORDER_STATUSES,
  TAX_RATE,
  calcShipping,
  couponValidation,
  couponDiscount,
  mapOrder,
} from '../utils/transformers.js';
import { sendOrderConfirmation, sendOrderStatusUpdate } from '../utils/sendEmail.js';

// ---------------------------------------------------------------- Place order
export const createOrder = asyncHandler(async (req, res, next) => {
  const { addressId, paymentMethod = 'razorpay', couponCode } = req.body;
  if (!addressId) return next(new AppError('Shipping address is required.', 400));

  const [addrRes, cartRes] = await Promise.all([
    supabase.from('addresses').select('*').eq('id', addressId).maybeSingle(),
    supabase.from('carts').select('id').eq('user_id', req.user.id).maybeSingle(),
  ]);

  const address = addrRes.data;
  if (!address || address.user_id !== req.user.id) {
    return next(new AppError('Shipping address not found.', 404));
  }
  const cartId = cartRes.data?.id;
  if (!cartId) return next(new AppError('Your cart is empty.', 400));

  const { data: cartItems } = await supabase
    .from('cart_items')
    .select('*')
    .eq('cart_id', cartId)
    .eq('saved_for_later', false);
  if (!cartItems?.length) return next(new AppError('Your cart is empty.', 400));

  const productIds = [...new Set(cartItems.map((i) => i.product_id))];
  const { data: products } = await supabase.from('products').select('*').in('id', productIds);
  const pmap = Object.fromEntries((products || []).map((p) => [p.id, p]));

  const liveItems = cartItems.filter((i) => pmap[i.product_id]);
  if (!liveItems.length) return next(new AppError('No items to order.', 400));

  // Validate stock
  for (const item of liveItems) {
    const p = pmap[item.product_id];
    if (p.stock < item.quantity) {
      return next(
        new AppError(`Insufficient stock for "${p.name}". Available: ${p.stock}.`, 400)
      );
    }
  }

  const items = liveItems.map((item) => {
    const p = pmap[item.product_id];
    return {
      product: p.id,
      name: p.name,
      image: p.images?.[0] || '',
      price: Number(p.discount_price ?? p.price),
      quantity: item.quantity,
      variant: item.variant || null,
    };
  });

  const itemsPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount = couponCode ? await applyCoupon(couponCode, itemsPrice) : 0;
  // Tax on the discounted amount — matches the client's checkout math
  const tax = Math.round((itemsPrice - discount) * TAX_RATE);
  const shipping = calcShipping(itemsPrice - discount);
  const total = Math.max(0, itemsPrice - discount + tax + shipping);

  const orderNumber = `SS-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;

  const { data: order, error } = await supabase
    .from('orders')
    .insert({
      order_number: orderNumber,
      user_id: req.user.id,
      items,
      shipping_address: {
        fullName: address.full_name,
        mobile: address.mobile,
        line1: address.line1,
        line2: address.line2,
        city: address.city,
        state: address.state,
        country: address.country,
        postalCode: address.postal_code,
      },
      payment_method: paymentMethod === 'mock' ? 'mock' : 'razorpay',
      items_price: Math.round(itemsPrice),
      tax,
      shipping,
      discount,
      total: Math.round(total),
      coupon: couponCode || null,
      status_history: [{ status: 'pending', note: 'Order placed, awaiting payment.', createdAt: new Date().toISOString() }],
    })
    .select('*')
    .single();
  if (error) return next(new AppError(error.message, 400));

  // Reserve stock & bump sold counts
  for (const item of liveItems) {
    const p = pmap[item.product_id];
    await supabase
      .from('products')
      .update({
        stock: Math.max(0, p.stock - item.quantity),
        sold_count: (p.sold_count || 0) + item.quantity,
      })
      .eq('id', p.id);
  }

  // Remove ordered items from cart (keep saved-for-later)
  await supabase
    .from('cart_items')
    .delete()
    .eq('cart_id', cartId)
    .eq('saved_for_later', false)
    .in('product_id', liveItems.map((i) => i.product_id));

  sendOrderConfirmation(req.user.email, order.order_number, order.total);
  await Notification.create({
    user_id: req.user.id,
    title: 'Order placed',
    message: `Order ${order.order_number} has been placed. Please complete payment to confirm.`,
    type: 'order',
    link: `/orders/${order.id}`,
  });

  res.status(201).json({
    success: true,
    order: mapOrder(order, { id: req.user.id, name: req.user.name, email: req.user.email, mobile: req.user.mobile }),
  });
});

const applyCoupon = async (code, subtotal) => {
  if (!code) return 0;
  const { data: coupon } = await supabase
    .from('coupons')
    .select('*')
    .eq('code', String(code).toUpperCase().trim())
    .maybeSingle();
  if (!coupon) throw new AppError('Invalid coupon code.', 400);
  const check = couponValidation(coupon, subtotal);
  if (!check.valid) throw new AppError(check.reason, 400);
  // usedCount is incremented on successful payment (see paymentController.verifyPayment)
  return couponDiscount(coupon, subtotal);
};

// ---------------------------------------------------------------- My orders
export const getMyOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = 10;
  const from = (page - 1) * limit;

  const { data, count, error } = await supabase
    .from('orders')
    .select('*', { count: 'exact' })
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false })
    .range(from, from + limit - 1);
  if (error) throw error;

  res.json({
    success: true,
    orders: (data || []).map(mapOrder),
    pagination: { page, limit, total: count || 0, pages: Math.ceil((count || 0) / limit) },
  });
});

// ---------------------------------------------------------------- Order detail
export const getOrder = asyncHandler(async (req, res, next) => {
  const { data: order, error } = await supabase
    .from('orders')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle();
  if (error || !order) return next(new AppError('Order not found.', 404));
  if (order.user_id !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You do not have access to this order.', 403));
  }
  res.json({ success: true, order: mapOrder(order) });
});

// ---------------------------------------------------------------- Cancel
export const cancelOrder = asyncHandler(async (req, res, next) => {
  const { reason } = req.body;
  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle();
  if (!order) return next(new AppError('Order not found.', 404));
  if (order.user_id !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You cannot cancel this order.', 403));
  }

  const cancellable = ['pending', 'confirmed', 'processing'];
  if (!cancellable.includes(order.order_status)) {
    return next(new AppError(`Orders in "${order.order_status}" state cannot be cancelled.`, 400));
  }

  // Restore stock
  for (const item of order.items || []) {
    const { data: product } = await supabase
      .from('products')
      .select('id, stock, sold_count')
      .eq('id', item.product)
      .maybeSingle();
    if (product) {
      await supabase
        .from('products')
        .update({
          stock: product.stock + item.quantity,
          sold_count: Math.max(0, (product.sold_count || 0) - item.quantity),
        })
        .eq('id', product.id);
    }
  }

  const history = order.status_history || [];
  history.push({
    status: 'cancelled',
    changedBy: req.user.id,
    note: reason || 'Cancelled by customer',
    createdAt: new Date().toISOString(),
  });

  const { data: updated, error } = await supabase
    .from('orders')
    .update({
      order_status: 'cancelled',
      cancelled_at: new Date().toISOString(),
      cancel_reason: reason || 'Cancelled by customer',
      status_history: history,
    })
    .eq('id', req.params.id)
    .select('*')
    .single();
  if (error) return next(new AppError(error.message, 400));

  res.json({ success: true, message: 'Order cancelled.', order: mapOrder(updated) });
});

// ---------------------------------------------------------------- Admin: all orders
export const getOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = 10;
  const from = (page - 1) * limit;
  const { status, search } = req.query;

  let q = supabase.from('orders').select('*', { count: 'exact' });
  if (status && ORDER_STATUSES.includes(status)) q = q.eq('order_status', status);
  if (search) q = q.ilike('order_number', `%${search}%`);
  q = q.order('created_at', { ascending: false }).range(from, from + limit - 1);

  const { data, count, error } = await q;
  if (error) throw error;

  const orders = data || [];
  const userIds = [...new Set(orders.map((o) => o.user_id))];
  const { data: users } = userIds.length
    ? await supabase.from('users').select('id, name, email, mobile').in('id', userIds)
    : { data: [] };
  const umap = Object.fromEntries((users || []).map((u) => [u.id, u]));

  res.json({
    success: true,
    orders: orders.map((o) => mapOrder(o, umap[o.user_id])),
    pagination: { page, limit, total: count || 0, pages: Math.ceil((count || 0) / limit) },
  });
});

// ---------------------------------------------------------------- Admin: update status
export const updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { status, note } = req.body;
  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle();
  if (!order) return next(new AppError('Order not found.', 404));
  if (!ORDER_STATUSES.includes(status)) return next(new AppError('Invalid order status.', 400));
  if (order.order_status === 'cancelled' || order.order_status === 'delivered') {
    return next(new AppError(`This order is ${order.order_status} and cannot be changed.`, 400));
  }

  const history = order.status_history || [];
  history.push({ status, changedBy: req.user.id, note: note || '', createdAt: new Date().toISOString() });

  const patch = {
    order_status: status,
    status_history: history,
  };
  if (status === 'delivered') patch.delivered_at = new Date().toISOString();

  const { data: updated, error } = await supabase
    .from('orders')
    .update(patch)
    .eq('id', req.params.id)
    .select('*')
    .single();
  if (error) return next(new AppError(error.message, 400));

  const { data: user } = await supabase
    .from('users')
    .select('email, name')
    .eq('id', order.user_id)
    .maybeSingle();
  sendOrderStatusUpdate(user?.email || '', order.order_number, status);
  await Notification.create({
    user_id: order.user_id,
    title: 'Order update',
    message: `Order ${order.order_number} is now ${status.replace(/_/g, ' ')}.`,
    type: 'shipping',
    link: `/orders/${order.id}`,
  });

  res.json({ success: true, order: mapOrder(updated) });
});

// ---------------------------------------------------------------- Invoice (plain-text download)
export const getInvoice = asyncHandler(async (req, res, next) => {
  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle();
  if (!order) return next(new AppError('Order not found.', 404));
  if (order.user_id !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You do not have access to this order.', 403));
  }

  const sa = order.shipping_address || {};
  const lines = [
    '========================================',
    '          SHOPSPHERE INVOICE',
    '========================================',
    `Invoice # : ${order.order_number}`,
    `Date      : ${new Date(order.created_at).toLocaleString()}`,
    `Status    : ${order.order_status} / ${order.payment_status}`,
    '',
    'Bill To:',
    `${sa.fullName}`,
    `${sa.line1}${sa.line2 ? ', ' + sa.line2 : ''}`,
    `${sa.city}, ${sa.state} ${sa.postalCode}`,
    `${sa.country}`,
    '',
    '----------------------------------------',
    'Items:',
    ...(order.items || []).map((i) => `${i.quantity} x ${i.name} @ ₹${i.price} = ₹${i.price * i.quantity}`),
    '----------------------------------------',
    `Items Total : ₹${order.items_price}`,
    `Tax (GST)   : ₹${order.tax}`,
    `Shipping    : ₹${order.shipping}`,
    `Discount    : -₹${order.discount}`,
    `GRAND TOTAL : ₹${order.total}`,
    '========================================',
    'Thank you for shopping with ShopSphere!',
  ];

  res.setHeader('Content-Type', 'text/plain');
  res.setHeader('Content-Disposition', `attachment; filename="invoice-${order.order_number}.txt"`);
  res.send(lines.join('\n'));
});
