import { supabase, isSupabaseConfigured } from './supabaseClient';

export const cartService = {
  async getCart(userId) {
    if (!isSupabaseConfigured || !userId) {
      const stored = localStorage.getItem('auracart_local_cart');
      return { data: stored ? JSON.parse(stored) : [], error: null };
    }

    const { data: cart } = await supabase
      .from('carts')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!cart) return { data: [], error: null };

    const { data: items, error } = await supabase
      .from('cart_items')
      .select('*, products(*)')
      .eq('cart_id', cart.id);

    return { data: items || [], error: error ? error.message : null };
  },

  async syncCart(userId, cartItems) {
    if (!isSupabaseConfigured || !userId) {
      localStorage.setItem('auracart_local_cart', JSON.stringify(cartItems));
      return { success: true, error: null };
    }

    // Upsert user cart
    let { data: cart } = await supabase
      .from('carts')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!cart) {
      const { data: newCart } = await supabase
        .from('carts')
        .insert([{ user_id: userId }])
        .select()
        .single();
      cart = newCart;
    }

    if (cart) {
      // Clear existing items
      await supabase.from('cart_items').delete().eq('cart_id', cart.id);

      if (cartItems.length > 0) {
        const rows = cartItems.map((item) => ({
          cart_id: cart.id,
          product_id: item.product.id,
          quantity: item.quantity,
        }));
        await supabase.from('cart_items').insert(rows);
      }
    }

    return { success: true, error: null };
  }
};
