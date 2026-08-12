import React, { useEffect, useState } from 'react';
import { adminService } from '../services/adminService';
import { useNotification } from '../contexts/NotificationContext';
import { formatDateTime } from '../utils/formatters';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Users, Shield, User } from 'lucide-react';

const UserManagement = () => {
  const { addNotification } = useNotification();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      const res = await adminService.getUsers();
      setUsers(res.data || []);
      setLoading(false);
    };
    fetchUsers();
  }, []);

  const handleRoleToggle = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'customer' : 'admin';
    const res = await adminService.updateUserRole(userId, newRole);

    if (!res.error) {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
      addNotification(`Updated user role to ${newRole}`, 'success');
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading customer directory..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-white">User & Role Management</h1>
        <p className="text-xs text-slate-400">View accounts and toggle customer/admin permissions ({users.length})</p>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="p-4">User</th>
                <th className="p-4">Email</th>
                <th className="p-4">Assigned Role</th>
                <th className="p-4">Joined Date</th>
                <th className="p-4 text-right">Role Toggle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-900/50 transition-colors">
                  <td className="p-4 font-bold text-white flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xs">
                      {u.full_name?.charAt(0) || u.email?.charAt(0) || 'U'}
                    </div>
                    <span>{u.full_name || 'Anonymous User'}</span>
                  </td>
                  <td className="p-4 text-slate-300">{u.email}</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border uppercase ${
                        u.role === 'admin'
                          ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {u.role || 'customer'}
                    </span>
                  </td>
                  <td className="p-4 text-slate-400">{formatDateTime(u.created_at)}</td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleRoleToggle(u.id, u.role)}
                      className="px-3 py-1 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 text-[11px] font-semibold transition-colors"
                    >
                      Set as {u.role === 'admin' ? 'Customer' : 'Admin'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
