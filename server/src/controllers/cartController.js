import { supabase } from '../config/supabase.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { mapProduct } from '../utils/transformers.js';

const getOrCreateCart = async (userId) => {
  let { data } = await supabase.from('carts').select('id').eq('user_id', userId).maybeSingle();
  if (!data) {
    const { data: created } = await supabase.from('carts').insert({ user_id: userId }).select('id').single();
    data = created;
  }
  return data.id;
};

const fetchCartItems = async (cartId) => {
  const { data: items } = await supabase
    .from('cart_items')
    .select('*')
    .eq('cart_id', cartId)
    .order('created_at', { ascending: true });
  const rows = items || [];

  const productIds = [...new Set(rows.map((r) => r.product_id))];
  const { data: products } = productIds.length
    ? await supabase.from('products').select('*').in('id', productIds)
    : { data: [] };
  const pmap = Object.fromEntries((products || []).map((p) => [p.id, p]));

  return rows
    .filter((r) => pmap[r.product_id])
    .map((r) => ({
      _id: r.id,
      product: mapProduct(pmap[r.product_id]),
      quantity: r.quantity,
      variant: r.variant || null,
      savedForLater: r.saved_for_later,
    }));
};

const cartResponse = async (userId) => {
  const cartId = await getOrCreateCart(userId);
  const items = await fetchCartItems(cartId);
  return {
    cart: { user: userId, items },
    items: items.filter((i) => !i.savedForLater),
    savedForLater: items.filter((i) => i.savedForLater),
  };
};

export const getCart = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await cartResponse(req.user.id)) });
});

// ---------------------------------------------------------------- Add item
export const addToCart = asyncHandler(async (req, res, next) => {
  const { productId, quantity = 1, variant = null } = req.body;
  if (!productId) return next(new AppError('Product id is required.', 400));

  const { data: product } = await supabase
    .from('products')
    .select('id, stock, is_active')
    .eq('id', productId)
    .maybeSingle();
  if (!product) return next(new AppError('Product not found.', 404));
  if (!product.is_active) return next(new AppError('This product is no longer available.', 400));

  const cartId = await getOrCreateCart(req.user.id);
  const { data: existing } = await supabase
    .from('cart_items')
    .select('*')
    .eq('cart_id', cartId)
    .eq('product_id', productId)
    .eq('saved_for_later', false)
    .maybeSingle();

  if (existing) {
    const newQty = Math.min(existing.quantity + Number(quantity), Math.max(product.stock, 1));
    await supabase.from('cart_items').update({ quantity: newQty }).eq('id', existing.id);
  } else {
    const { error } = await supabase.from('cart_items').insert({
      cart_id: cartId,
      product_id: productId,
      quantity: Number(quantity),
      variant: variant || null,
      saved_for_later: false,
    });
    if (error) return next(new AppError(error.message, 400));
  }

  res.json({ success: true, message: 'Added to cart', ...(await cartResponse(req.user.id)) });
});

// ---------------------------------------------------------------- Update item
export const updateCartItem = asyncHandler(async (req, res, next) => {
  const { quantity, savedForLater } = req.body;
  const cartId = await getOrCreateCart(req.user.id);

  let targetQty = null;
  if (quantity !== undefined) {
    const { data: product } = await supabase
      .from('products')
      .select('stock')
      .eq('id', req.params.id)
      .maybeSingle();
    const maxQty = Math.max(product?.stock ?? 1, 1);
    targetQty = Math.min(Math.max(1, Number(quantity)), maxQty);
  }

  if (savedForLater !== undefined) {
    // A product can exist as both a live and a saved row — collapse to a
    // single row carrying the requested flag so state can't duplicate.
    const { data: rows } = await supabase
      .from('cart_items')
      .select('*')
      .eq('cart_id', cartId)
      .eq('product_id', req.params.id);
    if (!rows?.length) return next(new AppError('Item not found in cart.', 404));

    const liveRow = rows.find((r) => !r.saved_for_later);
    const qty = targetQty ?? liveRow?.quantity ?? rows[0].quantity;
    const variant = liveRow?.variant ?? rows[0].variant ?? null;

    await supabase
      .from('cart_items')
      .delete()
      .eq('cart_id', cartId)
      .eq('product_id', req.params.id);
    const { error } = await supabase.from('cart_items').insert({
      cart_id: cartId,
      product_id: req.params.id,
      quantity: qty,
      variant,
      saved_for_later: Boolean(savedForLater),
    });
    if (error) return next(new AppError(error.message, 400));
  } else if (targetQty !== null) {
    const { data: item } = await supabase
      .from('cart_items')
      .select('*')
      .eq('cart_id', cartId)
      .eq('product_id', req.params.id)
      .eq('saved_for_later', false)
      .maybeSingle();
    if (!item) return next(new AppError('Item not found in cart.', 404));
    await supabase.from('cart_items').update({ quantity: targetQty }).eq('id', item.id);
  } else {
    const { data: item } = await supabase
      .from('cart_items')
      .select('id')
      .eq('cart_id', cartId)
      .eq('product_id', req.params.id)
      .maybeSingle();
    if (!item) return next(new AppError('Item not found in cart.', 404));
  }

  res.json({ success: true, ...(await cartResponse(req.user.id)) });
});

// ---------------------------------------------------------------- Remove item
export const removeFromCart = asyncHandler(async (req, res, next) => {
  const cartId = await getOrCreateCart(req.user.id);
  await supabase
    .from('cart_items')
    .delete()
    .eq('cart_id', cartId)
    .eq('product_id', req.params.id);
  res.json({ success: true, message: 'Removed from cart', ...(await cartResponse(req.user.id)) });
});

// ---------------------------------------------------------------- Clear
export const clearCart = asyncHandler(async (req, res) => {
  const cartId = await getOrCreateCart(req.user.id);
  await supabase.from('cart_items').delete().eq('cart_id', cartId);
  res.json({ success: true, message: 'Cart cleared' });
});
