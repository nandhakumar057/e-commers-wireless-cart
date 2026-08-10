import crypto from 'crypto';
import { razorpayInstance } from '../config/razorpay.js';
import { config, razorpayConfigured } from '../config/index.js';
import { supabase } from '../config/supabase.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { mapOrder } from '../utils/transformers.js';

/**
 * Undo the effects of createOrder when payment never completes:
 * restore product stock and re-add the ordered items to the user's cart.
 * Idempotent — only acts while the order payment is still 'pending'.
 */
const rollbackOrder = async (order) => {
  if (!order || order.payment_status !== 'pending') return;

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

  const { data: cart } = await supabase.from('carts').select('id').eq('user_id', order.user_id).maybeSingle();
  if (cart) {
    const { data: existingItems } = await supabase
      .from('cart_items')
      .select('product_id, saved_for_later')
      .eq('cart_id', cart.id)
      .eq('saved_for_later', false);
    const existing = new Set((existingItems || []).map((i) => i.product_id));
    const toAdd = (order.items || []).filter((i) => !existing.has(i.product));
    if (toAdd.length) {
      await supabase.from('cart_items').insert(
        toAdd.map((i) => ({
          cart_id: cart.id,
          product_id: i.product,
          quantity: i.quantity,
          variant: i.variant || null,
          saved_for_later: false,
        }))
      );
    }
  }

  const history = order.status_history || [];
  const lastEntry = history[history.length - 1];
  const note = 'Payment did not complete — stock and cart items were restored.';
  if (lastEntry && lastEntry.status === order.order_status) {
    lastEntry.note = note;
  } else {
    history.push({ status: order.order_status, note, createdAt: new Date().toISOString() });
  }

  await supabase
    .from('orders')
    .update({ payment_status: 'failed', status_history: history })
    .eq('id', order.id);
};

/**
 * POST /api/payment/create-order
 * Body: { amount, orderId, currency }
 * Creates a Razorpay order, or returns a mock order when keys are absent.
 */
export const createRazorpayOrder = asyncHandler(async (req, res, next) => {
  const { amount, orderId, currency = 'INR' } = req.body;
  if (!amount || !orderId) {
    return next(new AppError('Amount and order reference are required.', 400));
  }

  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .maybeSingle();
  if (!order || order.user_id !== req.user.id) {
    return next(new AppError('Order not found.', 404));
  }

  if (!razorpayConfigured) {
    // ---- MOCK MODE ----
    const mockOrder = { id: `mock_${Date.now()}`, amount, currency, receipt: order.order_number };
    return res.json({
      success: true,
      mock: true,
      order: mockOrder,
      keyId: 'mock',
    });
  }

  const rpOrder = await razorpayInstance.orders.create({
    amount: Math.round(amount * 100), // paise
    currency,
    receipt: order.order_number,
    notes: { orderId: order.id, userId: String(req.user.id) },
  });

  await supabase.from('orders').update({ razorpay_order_id: rpOrder.id }).eq('id', order.id);

  await supabase.from('payments').insert({
    user_id: req.user.id,
    order_id: order.id,
    method: 'razorpay',
    razorpay_order_id: rpOrder.id,
    amount: Number(amount),
    currency,
    status: 'pending',
  });

  res.json({ success: true, mock: false, order: rpOrder, keyId: config.razorpay.keyId });
});

/**
 * POST /api/payment/verify
 * Verifies the Razorpay signature (HMAC SHA256) or accepts mock payments.
 */
export const verifyPayment = asyncHandler(async (req, res, next) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId, mock } = req.body;
  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .maybeSingle();
  if (!order || order.user_id !== req.user.id) {
    return next(new AppError('Order not found.', 404));
  }

  let { data: payment } = await supabase
    .from('payments')
    .select('*')
    .eq('order_id', order.id)
    .eq('razorpay_order_id', razorpayOrderId || '')
    .maybeSingle();

  if (mock || !razorpayConfigured) {
    // ---- MOCK verification ----
    if (payment) {
      await supabase
        .from('payments')
        .update({
          razorpay_payment_id: razorpayPaymentId || `mock_pay_${Date.now()}`,
          razorpay_signature: razorpaySignature || 'mock_signature',
          status: 'captured',
        })
        .eq('id', payment.id);
    }
  } else {
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return next(new AppError('Payment verification data is incomplete.', 400));
    }
    const expected = crypto
      .createHmac('sha256', config.razorpay.keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (expected !== razorpaySignature) {
      await rollbackOrder(order);
      return next(new AppError('Payment signature verification failed.', 400));
    }

    if (payment) {
      await supabase
        .from('payments')
        .update({
          razorpay_payment_id: razorpayPaymentId,
          razorpay_signature: razorpaySignature,
          status: 'captured',
        })
        .eq('id', payment.id);
    }
  }

  // Mark order paid
  const history = order.status_history || [];
  const firstStatus = history[0];
  const patch = {
    payment_status: 'paid',
    razorpay_payment_id: razorpayPaymentId || order.razorpay_payment_id,
  };
  if (firstStatus?.status === 'pending' || !firstStatus) {
    history.push({
      status: 'confirmed',
      changedBy: req.user.id,
      note: 'Payment received — order confirmed.',
      createdAt: new Date().toISOString(),
    });
    patch.order_status = 'confirmed';
    patch.status_history = history;
  }

  const { data: updated, error } = await supabase
    .from('orders')
    .update(patch)
    .eq('id', order.id)
    .select('*')
    .single();
  if (error) return next(new AppError(error.message, 400));

  // Coupon usage is counted only once payment succeeds
  if (order.coupon) {
    const { data: coupon } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', order.coupon)
      .maybeSingle();
    if (coupon) {
      await supabase
        .from('coupons')
        .update({ used_count: (coupon.used_count || 0) + 1 })
        .eq('id', coupon.id);
    }
  }

  res.json({ success: true, message: 'Payment verified', order: mapOrder(updated) });
});

/**
 * POST /api/payment/failed - notify server about a failed payment attempt
 */
export const paymentFailed = asyncHandler(async (req, res, next) => {
  const { orderId, error } = req.body;
  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .maybeSingle();
  if (!order || order.user_id !== req.user.id) {
    return next(new AppError('Order not found.', 404));
  }

  const wasPending = order.payment_status === 'pending';
  await rollbackOrder(order);
  if (error && wasPending) {
    const { data: fresh } = await supabase
      .from('orders')
      .select('status_history')
      .eq('id', order.id)
      .single();
    const history = fresh?.status_history || [];
    const last = history[history.length - 1];
    if (last) {
      last.note = `Payment failed: ${String(error).slice(0, 200)}`;
      await supabase.from('orders').update({ status_history: history }).eq('id', order.id);
    }
  }
  res.json({ success: true });
});
