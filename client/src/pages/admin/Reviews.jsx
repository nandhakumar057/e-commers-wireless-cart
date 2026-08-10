import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { MessageSquareText, Check, X } from 'lucide-react';
import { reviewAPI } from '../../api/index.js';
import { addToast } from '../../store/slices/uiSlice.js';
import { formatDate } from '../../utils/helpers.js';
import RatingStars from '../../components/RatingStars.jsx';
import { PageLoader } from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
];

export default function AdminReviews() {
  const dispatch = useDispatch();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await reviewAPI.adminAll();
      setReviews(data.reviews);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggle = async (r) => {
    try {
      const { data } = await reviewAPI.moderate(r._id);
      setReviews((prev) => prev.map((x) => (x._id === r._id ? data.review : x)));
      dispatch(addToast({ type: 'success', message: data.review.isApproved ? 'Review approved.' : 'Review unapproved.' }));
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.response?.data?.message || 'Update failed.' }));
    }
  };

  const pendingCount = reviews.filter((r) => !r.isApproved).length;
  const filtered = reviews.filter((r) =>
    filter === 'all' ? true : filter === 'approved' ? r.isApproved : !r.isApproved
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Reviews</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {reviews.length} reviews · {pendingCount} pending
            {pendingCount > 0 && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">{pendingCount} to moderate</span>}
          </p>
        </div>
        <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                filter === f.key
                  ? 'bg-gradient-to-r from-brand-600 to-accent-600 text-white shadow'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <PageLoader label="Loading reviews…" />
      ) : reviews.length === 0 ? (
        <EmptyState icon={MessageSquareText} title="No reviews yet" message="Reviews left by customers will appear here." />
      ) : filtered.length === 0 ? (
        <EmptyState icon={MessageSquareText} title="Nothing here" message="No reviews match this filter." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400 dark:border-slate-800">
                  <th className="px-5 py-3 font-semibold">Product</th>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Rating</th>
                  <th className="px-5 py-3 font-semibold">Review</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((r) => (
                  <tr key={r._id} className="align-top transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="max-w-[180px] truncate px-5 py-3.5 font-semibold text-slate-700 dark:text-slate-200">
                      {r.product?.name || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.user?.name || '—'}</td>
                    <td className="px-5 py-3.5">
                      <RatingStars value={r.rating} size={13} />
                    </td>
                    <td className="max-w-[280px] px-5 py-3.5">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{r.title}</p>
                      <p className="mt-0.5 line-clamp-3 text-xs text-slate-500 dark:text-slate-400">{r.comment}</p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-500 dark:text-slate-400">{formatDate(r.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        r.isApproved
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'
                      }`}>
                        {r.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end">
                        <button
                          onClick={() => toggle(r)}
                          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                            r.isApproved
                              ? 'text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-slate-800'
                              : 'bg-emerald-600 text-white hover:bg-emerald-700'
                          }`}
                        >
                          {r.isApproved ? (
                            <><X size={13} /> Unapprove</>
                          ) : (
                            <><Check size={13} /> Approve</>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
