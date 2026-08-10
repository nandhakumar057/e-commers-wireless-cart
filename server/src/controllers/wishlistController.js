import { supabase } from '../config/supabase.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { mapProduct } from '../utils/transformers.js';

const getOrCreateWishlist = async (userId) => {
  let { data } = await supabase
    .from('wishlists')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();
  if (!data) {
    const { data: created } = await supabase.from('wishlists').insert({ user_id: userId }).select('id').single();
    data = created;
  }
  return data.id;
};

export const getWishlist = asyncHandler(async (req, res) => {
  const wlId = await getOrCreateWishlist(req.user.id);
  const { data: items } = await supabase
    .from('wishlist_items')
    .select('product_id')
    .eq('wishlist_id', wlId)
    .order('created_at', { ascending: true });
  const productIds = (items || []).map((r) => r.product_id);

  const { data: products } = productIds.length
    ? await supabase.from('products').select('*').in('id', productIds)
    : { data: [] };
  const pmap = Object.fromEntries((products || []).map((p) => [p.id, p]));

  res.json({ success: true, wishlist: productIds.map((id) => mapProduct(pmap[id])).filter(Boolean) });
});

export const toggleWishlist = asyncHandler(async (req, res, next) => {
  const { productId } = req.body;
  if (!productId) return next(new AppError('Product id is required.', 400));

  const wlId = await getOrCreateWishlist(req.user.id);
  const { data: existing } = await supabase
    .from('wishlist_items')
    .select('id')
    .eq('wishlist_id', wlId)
    .eq('product_id', productId)
    .maybeSingle();

  let added;
  if (existing) {
    await supabase.from('wishlist_items').delete().eq('id', existing.id);
    added = false;
  } else {
    const { error } = await supabase.from('wishlist_items').insert({ wishlist_id: wlId, product_id: productId });
    if (error) return next(new AppError(error.message, 400));
    added = true;
  }

  res.json({ success: true, added, message: added ? 'Added to wishlist' : 'Removed from wishlist' });
});

export const removeFromWishlist = asyncHandler(async (req, res, next) => {
  const wlId = await getOrCreateWishlist(req.user.id);
  await supabase.from('wishlist_items').delete().eq('wishlist_id', wlId).eq('product_id', req.params.id);
  res.json({ success: true, message: 'Removed from wishlist' });
});

// Move wishlist item to cart
export const moveToCart = asyncHandler(async (req, res, next) => {
  const productId = req.params.id;
  const wlId = await getOrCreateWishlist(req.user.id);

  const { data: inWl } = await supabase
    .from('wishlist_items')
    .select('id')
    .eq('wishlist_id', wlId)
    .eq('product_id', productId)
    .maybeSingle();
  if (!inWl) return next(new AppError('Product not in wishlist.', 404));

  let { data: cart } = await supabase.from('carts').select('id').eq('user_id', req.user.id).maybeSingle();
  if (!cart) {
    const { data: created } = await supabase.from('carts').insert({ user_id: req.user.id }).select('id').single();
    cart = created;
  }

  const { data: existing } = await supabase
    .from('cart_items')
    .select('*')
    .eq('cart_id', cart.id)
    .eq('product_id', productId)
    .eq('saved_for_later', false)
    .maybeSingle();

  if (existing) {
    await supabase.from('cart_items').update({ quantity: existing.quantity + 1 }).eq('id', existing.id);
  } else {
    await supabase.from('cart_items').insert({ cart_id: cart.id, product_id: productId, quantity: 1 });
  }

  await supabase.from('wishlist_items').delete().eq('id', inWl.id);
  res.json({ success: true, message: 'Moved to cart' });
});
