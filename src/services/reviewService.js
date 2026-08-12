import { supabase, isSupabaseConfigured } from './supabaseClient';
import { INITIAL_REVIEWS } from '../utils/mockData';

export const reviewService = {
  async getReviewsByProduct(productId) {
    if (!isSupabaseConfigured) {
      const filtered = INITIAL_REVIEWS.filter((r) => r.product_id === productId);
      return { data: filtered, error: null };
    }

    const { data, error } = await supabase
      .from('reviews')
      .select('*, profiles(full_name, avatar_url)')
      .eq('product_id', productId)
      .order('created_at', { ascending: false });

    return { data, error: error ? error.message : null };
  },

  async addReview({ productId, userId, userName, rating, title, comment }) {
    if (!isSupabaseConfigured) {
      const newReview = {
        id: 'rev-' + Date.now(),
        product_id: productId,
        user_name: userName || 'Verified Purchaser',
        rating,
        title,
        comment,
        created_at: new Date().toISOString(),
      };
      INITIAL_REVIEWS.unshift(newReview);
      return { data: newReview, error: null };
    }

    const { data, error } = await supabase
      .from('reviews')
      .insert([
        {
          product_id: productId,
          user_id: userId,
          rating,
          title,
          comment,
        },
      ])
      .select()
      .single();

    return { data, error: error ? error.message : null };
  }
};
