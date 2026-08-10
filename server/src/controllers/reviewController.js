import { supabase } from '../config/supabase.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { mapReview } from '../utils/transformers.js';

const recomputeRating = async (productId) => {
  const { data: reviews } = await supabase
    .from('reviews')
    .select('rating')
    .eq('product_id', productId)
    .eq('is_approved', true);

  const rows = reviews || [];
  let rating = 0;
  let numReviews = 0;
  if (rows.length) {
    numReviews = rows.length;
    rating = Math.round((rows.reduce((a, r) => a + r.rating, 0) / numReviews) * 10) / 10;
  }
  await supabase.from('products').update({ rating, num_reviews: numReviews }).eq('id', productId);
};

const hasPurchased = async (userId, productId) => {
  const { data } = await supabase
    .from('orders')
    .select('id')
    .eq('user_id', userId)
    .contains('items', [{ product: productId }])
    .in('order_status', ['delivered', 'shipped', 'out_for_delivery'])
    .limit(1);
  return Boolean(data?.length);
};

const loadUsers = async (rows) => {
  const userIds = [...new Set((rows || []).map((r) => r.user_id).filter(Boolean))];
  const { data: users } = userIds.length
    ? await supabase.from('users').select('id, name, avatar').in('id', userIds)
    : { data: [] };
  return Object.fromEntries((users || []).map((u) => [u.id, u]));
};

// ---------------------------------------------------------------- GET product reviews
export const getProductReviews = asyncHandler(async (req, res) => {
  const { data: rows } = await supabase
    .from('reviews')
    .select('*')
    .eq('product_id', req.params.productId)
    .eq('is_approved', true)
    .order('created_at', { ascending: false })
    .limit(50);

  const reviews = rows || [];
  const umap = await loadUsers(reviews);

  const ratingBreakdown = {};
  reviews.forEach((r) => {
    ratingBreakdown[r.rating] = (ratingBreakdown[r.rating] || 0) + 1;
  });

  res.json({
    success: true,
    reviews: reviews.map((r) => mapReview(r, umap[r.user_id])),
    ratingBreakdown,
  });
});

// ---------------------------------------------------------------- Create
export const createReview = asyncHandler(async (req, res, next) => {
  const { productId, rating, title, comment } = req.body;

  const { data: product } = await supabase
    .from('products')
    .select('id')
    .eq('id', productId)
    .maybeSingle();
  if (!product) return next(new AppError('Product not found.', 404));

  const { data: existing } = await supabase
    .from('reviews')
    .select('id')
    .eq('user_id', req.user.id)
    .eq('product_id', productId)
    .maybeSingle();
  if (existing) return next(new AppError('You have already reviewed this product.', 409));

  const purchased = await hasPurchased(req.user.id, productId);
  if (!purchased) {
    return next(new AppError('You can only review products you have purchased.', 403));
  }

  const { data: created, error } = await supabase
    .from('reviews')
    .insert({ user_id: req.user.id, product_id: productId, rating, title, comment })
    .select('*')
    .single();
  if (error) return next(new AppError(error.message, 400));

  await recomputeRating(productId);
  res.status(201).json({ success: true, review: mapReview(created, { id: req.user.id, name: req.user.name, avatar: req.user.avatar }) });
});

// ---------------------------------------------------------------- Update
export const updateReview = asyncHandler(async (req, res, next) => {
  const { data: review } = await supabase
    .from('reviews')
    .select('*')
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)
    .maybeSingle();
  if (!review) return next(new AppError('Review not found.', 404));

  const patch = {};
  if (req.body.rating) patch.rating = req.body.rating;
  if (req.body.title) patch.title = req.body.title;
  if (req.body.comment) patch.comment = req.body.comment;
  patch.is_edited = true;

  const { data: updated, error } = await supabase
    .from('reviews')
    .update(patch)
    .eq('id', req.params.id)
    .select('*')
    .single();
  if (error) return next(new AppError(error.message, 400));

  await recomputeRating(review.product_id);
  res.json({ success: true, review: mapReview(updated) });
});

// ---------------------------------------------------------------- Delete
export const deleteReview = asyncHandler(async (req, res, next) => {
  const { data: review } = await supabase
    .from('reviews')
    .select('*')
    .eq('id', req.params.id)
    .eq('user_id', req.user.id)
    .maybeSingle();
  if (!review) return next(new AppError('Review not found.', 404));

  await supabase.from('reviews').delete().eq('id', req.params.id);
  await recomputeRating(review.product_id);
  res.json({ success: true, message: 'Review deleted.' });
});

// ---------------------------------------------------------------- Admin: moderate
export const moderateReviews = asyncHandler(async (req, res) => {
  const { data: rows } = await supabase
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false });

  const reviews = rows || [];
  const umap = await loadUsers(reviews);
  const productIds = [...new Set(reviews.map((r) => r.product_id).filter(Boolean))];
  const { data: products } = productIds.length
    ? await supabase.from('products').select('id, name').in('id', productIds)
    : { data: [] };
  const pmap = Object.fromEntries((products || []).map((p) => [p.id, p]));

  res.json({
    success: true,
    reviews: reviews.map((r) => mapReview(r, umap[r.user_id], pmap[r.product_id])),
  });
});

export const toggleReviewApproval = asyncHandler(async (req, res, next) => {
  const { data: review } = await supabase
    .from('reviews')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle();
  if (!review) return next(new AppError('Review not found.', 404));

  const { data: updated, error } = await supabase
    .from('reviews')
    .update({ is_approved: !review.is_approved })
    .eq('id', req.params.id)
    .select('*')
    .single();
  if (error) return next(new AppError(error.message, 400));

  await recomputeRating(review.product_id);
  res.json({ success: true, review: mapReview(updated) });
});
