import { supabase, isSupabaseConfigured } from './supabaseClient';
import { MOCK_ORDERS } from '../utils/mockData';

export const orderService = {
  async getOrders(userId) {
    if (!isSupabaseConfigured || !userId) {
      const stored = localStorage.getItem('auracart_local_orders');
      const localOrders = stored ? JSON.parse(stored) : [];
      return { data: [...MOCK_ORDERS, ...localOrders], error: null };
    }

    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*), payments(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    return { data, error: error ? error.message : null };
  },

  async getOrderById(orderId) {
    if (!isSupabaseConfigured) {
      const stored = localStorage.getItem('auracart_local_orders');
      const all = [...MOCK_ORDERS, ...(stored ? JSON.parse(stored) : [])];
      const match = all.find((o) => o.id === orderId || o.order_number === orderId);
      return { data: match || null, error: match ? null : 'Order not found' };
    }

    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*), payments(*)')
      .eq('id', orderId)
      .single();

    return { data, error: error ? error.message : null };
  },

  async createOrder({ userId, items, subtotal, tax, shippingFee, discount, totalAmount, shippingAddress, billingAddress }) {
    const orderNumber = 'ORD-2026-' + Math.floor(1000 + Math.random() * 9000);

    if (!isSupabaseConfigured || !userId) {
      const newOrder = {
        id: 'ord-' + Date.now(),
        order_number: orderNumber,
        status: 'processing',
        subtotal,
        tax,
        shipping_fee: shippingFee,
        discount,
        total_amount: totalAmount,
        shipping_address: shippingAddress,
        billing_address: billingAddress || shippingAddress,
        created_at: new Date().toISOString(),
        items: items.map((i) => ({
          id: 'item-' + Math.random(),
          product_name: i.product.name,
          product_price: i.product.discount_price || i.product.price,
          quantity: i.quantity,
          image_url: i.product.images?.[0] || i.product.image_url,
        })),
        tracking_number: 'TRK-IND-' + Math.floor(100000 + Math.random() * 900000),
      };

      const stored = localStorage.getItem('auracart_local_orders');
      const existing = stored ? JSON.parse(stored) : [];
      existing.unshift(newOrder);
      localStorage.setItem('auracart_local_orders', JSON.stringify(existing));

      return { data: newOrder, error: null };
    }

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert([
        {
          user_id: userId,
          order_number: orderNumber,
          status: 'processing',
          subtotal,
          tax,
          shipping_fee: shippingFee,
          discount,
          total_amount: totalAmount,
          shipping_address: shippingAddress,
          billing_address: billingAddress || shippingAddress,
        },
      ])
      .select()
      .single();

    if (orderError) return { data: null, error: orderError.message };

    // Insert order items
    const orderItemsRows = items.map((item) => ({
      order_id: order.id,
      product_id: item.product.id,
      product_name: item.product.name,
      product_price: item.product.discount_price || item.product.price,
      quantity: item.quantity,
      image_url: item.product.images?.[0] || item.product.image_url,
    }));

    await supabase.from('order_items').insert(orderItemsRows);

    return { data: order, error: null };
  },

  async updateOrderStatus(orderId, status) {
    if (!isSupabaseConfigured) {
      const stored = localStorage.getItem('auracart_local_orders');
      const all = [...MOCK_ORDERS, ...(stored ? JSON.parse(stored) : [])];
      const match = all.find((o) => o.id === orderId);
      if (match) match.status = status;
      return { data: match, error: null };
    }

    const { data, error } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', orderId)
      .select()
      .single();

    return { data, error: error ? error.message : null };
  }
};
