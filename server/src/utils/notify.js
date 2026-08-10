import { supabase } from '../config/supabase.js';

/**
 * Thin wrapper so controllers can `await Notification.create({...})`
 * exactly like the old Mongoose model API.
 */
const Notification = {
  create: async ({ user_id, title, message, type = 'system', link = '' }) => {
    if (!user_id) return null;
    const { data, error } = await supabase.from('notifications').insert({ user_id, title, message, type, link });
    if (error) {
      console.error('Failed to create notification:', error.message);
      return null;
    }
    return data;
  },
};

export default Notification;
