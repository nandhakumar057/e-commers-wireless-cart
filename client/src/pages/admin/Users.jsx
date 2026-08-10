import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Search, Users as UsersIcon, ShieldCheck, ShieldOff } from 'lucide-react';
import { adminAPI } from '../../api/index.js';
import { addToast } from '../../store/slices/uiSlice.js';
import { formatINR, formatDate } from '../../utils/helpers.js';
import Pagination from '../../components/Pagination.jsx';
import { PageLoader } from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';

export default function AdminUsers() {
  const dispatch = useDispatch();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const load = async (p = page, q = debounced) => {
    setLoading(true);
    try {
      const { data } = await adminAPI.users({ page: p, search: q || undefined });
      setUsers(data.users);
      setPagination(data.pagination);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(page, debounced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, debounced]);

  const toggleActive = async (u) => {
    try {
      await adminAPI.updateUser(u._id, { isActive: !u.isActive });
      dispatch(addToast({ type: 'success', message: u.isActive ? 'User deactivated.' : 'User activated.' }));
      load();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.response?.data?.message || 'Update failed.' }));
    }
  };

  const toggleRole = async (u) => {
    const role = u.role === 'admin' ? 'customer' : 'admin';
    try {
      await adminAPI.updateUser(u._id, { role });
      dispatch(addToast({ type: 'success', message: `Role changed to ${role}.` }));
      load();
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.response?.data?.message || 'Update failed.' }));
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Users</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{pagination.total} users</p>
        </div>
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by name or email…"
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900"
        />
      </div>

      {loading && users.length === 0 ? (
        <PageLoader label="Loading users…" />
      ) : users.length === 0 ? (
        <EmptyState icon={UsersIcon} title="No users found" message="Users who sign up will appear here." />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400 dark:border-slate-800">
                    <th className="px-5 py-3 font-semibold">User</th>
                    <th className="px-5 py-3 font-semibold">Role</th>
                    <th className="px-5 py-3 font-semibold">Orders</th>
                    <th className="px-5 py-3 font-semibold">Spent</th>
                    <th className="px-5 py-3 font-semibold">Joined</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {users.map((u) => (
                    <tr key={u._id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-accent-600 text-sm font-bold text-white">
                            {u.name?.[0]?.toUpperCase() || 'U'}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-800 dark:text-slate-100">{u.name}</p>
                            <p className="truncate text-xs text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${u.role === 'admin' ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3 font-semibold text-slate-700 dark:text-slate-200">{u.orderCount || 0}</td>
                      <td className="px-5 py-3 font-semibold text-slate-700 dark:text-slate-200">{formatINR(u.totalSpent || 0)}</td>
                      <td className="px-5 py-3 text-slate-500 dark:text-slate-400">{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${u.isActive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => toggleRole(u)}
                            className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-500 transition-colors hover:bg-violet-50 hover:text-violet-600 dark:hover:bg-slate-800"
                            aria-label="Toggle admin role"
                          >
                            {u.role === 'admin' ? <ShieldOff size={14} /> : <ShieldCheck size={14} />}
                            {u.role === 'admin' ? 'Demote' : 'Make admin'}
                          </button>
                          <button
                            onClick={() => toggleActive(u)}
                            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${u.isActive ? 'text-rose-500 hover:bg-rose-50 dark:hover:bg-slate-800' : 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800'}`}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="mt-5">
            <Pagination page={page} pages={pagination.pages} onPage={setPage} />
          </div>
        </>
      )}
    </div>
  );
}
