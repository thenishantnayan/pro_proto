import { useEffect, useState } from 'react';
import { getUsers } from '../services/userService';

function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await getUsers();
        setUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load users.');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-white p-6 shadow-sm transition-colors dark:bg-slate-900 dark:shadow-none">
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">Admin Users</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Review registered users and their assigned platform roles.
        </p>
      </div>

      {loading ? (
        <div className="rounded-xl bg-white p-6 text-sm text-slate-600 shadow-sm transition-colors dark:bg-slate-900 dark:text-slate-400 dark:shadow-none">
          Loading users...
        </div>
      ) : null}

      {error ? (
        <div className="rounded-xl bg-red-50 p-6 text-sm text-red-600 shadow-sm">{error}</div>
      ) : null}

      {!loading && !error && users.length === 0 ? (
        <div className="rounded-xl bg-white p-6 text-sm text-slate-600 shadow-sm transition-colors dark:bg-slate-900 dark:text-slate-400 dark:shadow-none">
          No users found.
        </div>
      ) : null}

      {!loading && !error && users.length > 0 ? (
        <div className="overflow-hidden rounded-xl bg-white shadow-sm transition-colors dark:bg-slate-900 dark:shadow-none">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50 dark:bg-slate-800">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                    Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                    Email
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                    Role
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {users.map((user, index) => (
                  <tr key={user.id || user.email || index} className="hover:bg-slate-50 dark:hover:bg-slate-800/70">
                    <td className="px-6 py-4 text-sm font-medium text-slate-900 dark:text-slate-100">
                      {user.name || 'Unknown User'}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                      {user.email || 'No email'}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className="rounded-full bg-slate-100 px-3 py-1 font-medium capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {user.role || 'unassigned'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default AdminUsersPage;
