import { supabase, isSupabaseConfigured } from './supabaseClient';

export const paymentService = {
  async recordPayment({ orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature, amount, status = 'success' }) {
    if (!isSupabaseConfigured) {
      return {
        data: {
          id: 'pay-' + Date.now(),
          order_id: orderId,
          razorpay_payment_id: razorpayPaymentId,
          amount,
          status,
          created_at: new Date().toISOString(),
        },
        error: null,
      };
    }

    const { data, error } = await supabase
      .from('payments')
      .insert([
        {
          order_id: orderId,
          razorpay_payment_id: razorpayPaymentId,
          razorpay_order_id: razorpayOrderId,
          razorpay_signature: razorpaySignature,
          amount,
          status,
          payment_method: 'Razorpay',
        },
      ])
      .select()
      .single();

    return { data, error: error ? error.message : null };
  }
};
