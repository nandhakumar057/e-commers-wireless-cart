import React, { useState } from 'react';
import { Star, MessageSquare, UserCheck } from 'lucide-react';
import { formatDate } from '../../utils/formatters';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../contexts/NotificationContext';

const ReviewSection = ({ productId, reviews = [], onSubmitReview }) => {
  const { isAuthenticated, user } = useAuth();
  const { addNotification } = useNotification();
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    onSubmitReview({
      productId,
      userId: user?.id || 'usr-guest',
      userName: user?.full_name || 'Verified Purchaser',
      rating,
      title,
      comment,
    });

    addNotification('Thank you! Your review has been published.', 'success');
    setTitle('');
    setComment('');
    setRating(5);
  };

  const avgRating = reviews.length
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  return (
    <div className="space-y-8 pt-8 border-t border-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-brand-400" />
            <span>Customer Reviews</span>
          </h3>
          <p className="text-sm text-slate-400">Authentic feedback from verified buyers</p>
        </div>

        <div className="flex items-center gap-3 bg-slate-900 px-4 py-2.5 rounded-2xl border border-slate-800">
          <div className="flex items-center text-amber-400">
            <Star className="w-5 h-5 fill-amber-400" />
            <span className="ml-1.5 text-xl font-bold text-white">{avgRating}</span>
          </div>
          <span className="text-xs text-slate-400">Based on {reviews.length} reviews</span>
        </div>
      </div>

      {/* Review Form */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="glass-panel p-6 rounded-2xl space-y-4">
          <h4 className="text-base font-bold text-white">Write a Review</h4>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-2">Overall Score</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Headline / Summary</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Incredible sound performance!"
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Review Comments</label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Describe your hands-on experience with this product..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
              required
            />
          </div>

          <button
            type="submit"
            className="bg-brand-600 hover:bg-brand-500 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all shadow-md"
          >
            Submit Review
          </button>
        </form>
      ) : (
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-sm text-slate-400">
          Please <a href="/login" className="text-brand-400 font-semibold underline">sign in</a> to post a customer review.
        </div>
      )}

      {/* Review List */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <p className="text-sm text-slate-500 italic">No reviews posted for this item yet.</p>
        ) : (
          reviews.map((rev) => (
            <div key={rev.id} className="p-5 rounded-2xl glass-card border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-brand-500/20 text-brand-300 font-bold text-xs flex items-center justify-center">
                    {rev.user_name?.charAt(0) || 'U'}
                  </div>
                  <span className="text-sm font-bold text-white">{rev.user_name}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                    <UserCheck className="w-3 h-3" /> Verified Buyer
                  </span>
                </div>
                <span className="text-xs text-slate-500">{formatDate(rev.created_at)}</span>
              </div>

              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < rev.rating ? 'fill-amber-400' : 'text-slate-800'}`}
                  />
                ))}
              </div>

              {rev.title && <h5 className="text-sm font-semibold text-white">{rev.title}</h5>}
              <p className="text-xs text-slate-300 leading-relaxed">{rev.comment}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReviewSection;
