import { supabase } from '../config/supabase.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { mapCoupon, couponValidation, couponDiscount } from '../utils/transformers.js';

export const getCoupons = asyncHandler(async (req, res) => {
  const { data } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
  res.json({ success: true, coupons: (data || []).map(mapCoupon) });
});

export const validateCoupon = asyncHandler(async (req, res, next) => {
  const { code, subtotal } = req.body;
  const { data: coupon } = await supabase
    .from('coupons')
    .select('*')
    .eq('code', String(code || '').toUpperCase().trim())
    .maybeSingle();
  if (!coupon) return next(new AppError('Invalid coupon code.', 404));

  const check = couponValidation(coupon, Number(subtotal) || 0);
  if (!check.valid) return next(new AppError(check.reason, 400));

  const discount = couponDiscount(coupon, Number(subtotal) || 0);
  res.json({
    success: true,
    coupon: mapCoupon(coupon),
    discount,
    message: `Coupon applied! You save ₹${discount.toLocaleString('en-IN')}.`,
  });
});

export const createCoupon = asyncHandler(async (req, res, next) => {
  const body = req.body;
  const { data, error } = await supabase
    .from('coupons')
    .insert({
      code: String(body.code).toUpperCase().trim(),
      discount_type: body.discountType,
      discount_value: body.discountValue,
      min_order: body.minOrder ?? 0,
      max_discount: body.maxDiscount ?? 0,
      expiry_date: new Date(body.expiryDate).toISOString(),
      usage_limit: body.usageLimit ?? 0,
      is_active: body.isActive !== undefined ? Boolean(body.isActive) : true,
      description: body.description || '',
    })
    .select('*')
    .single();
  if (error) return next(new AppError(error.message, 400));
  res.status(201).json({ success: true, coupon: mapCoupon(data) });
});

export const updateCoupon = asyncHandler(async (req, res, next) => {
  const { data: existing } = await supabase
    .from('coupons')
    .select('id')
    .eq('id', req.params.id)
    .maybeSingle();
  if (!existing) return next(new AppError('Coupon not found.', 404));

  const body = req.body;
  const patch = {};
  if (body.code !== undefined) patch.code = String(body.code).toUpperCase().trim();
  if (body.discountType !== undefined) patch.discount_type = body.discountType;
  if (body.discountValue !== undefined) patch.discount_value = body.discountValue;
  if (body.minOrder !== undefined) patch.min_order = body.minOrder;
  if (body.maxDiscount !== undefined) patch.max_discount = body.maxDiscount;
  if (body.expiryDate !== undefined) patch.expiry_date = new Date(body.expiryDate).toISOString();
  if (body.usageLimit !== undefined) patch.usage_limit = body.usageLimit;
  if (body.isActive !== undefined) patch.is_active = Boolean(body.isActive);
  if (body.description !== undefined) patch.description = body.description;

  const { data, error } = await supabase
    .from('coupons')
    .update(patch)
    .eq('id', req.params.id)
    .select('*')
    .single();
  if (error) return next(new AppError(error.message, 400));
  res.json({ success: true, coupon: mapCoupon(data) });
});

export const deleteCoupon = asyncHandler(async (req, res, next) => {
  const { data: existing } = await supabase
    .from('coupons')
    .select('id')
    .eq('id', req.params.id)
    .maybeSingle();
  if (!existing) return next(new AppError('Coupon not found.', 404));

  await supabase.from('coupons').delete().eq('id', req.params.id);
  res.json({ success: true, message: 'Coupon deleted.' });
});
