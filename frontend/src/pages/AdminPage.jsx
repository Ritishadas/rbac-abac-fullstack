import { useEffect, useState } from 'react';
import api from '../api/axios';
import PageShell from '../components/PageShell';

function AdminPage() {
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState('Loading users...');
  const [error, setError] = useState('');

  const loadUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data.users);
      setMessage('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load users');
      setMessage('');
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const changeRole = async (userId, role) => {
    setError('');

    try {
      await api.patch(`/admin/users/${userId}/role`, { role });
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update role');
    }
  };

  return (
    <PageShell>
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-950">Admin User Management</h1>
            <p className="mt-2 text-sm text-slate-600">Promote viewers to managers or demote managers back to viewers.</p>
          </div>
        </div>

        {message && <p className="mt-6 text-slate-600">{message}</p>}
        {error && <p className="mt-6 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {!message && (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3 font-semibold text-slate-700">Username</th>
                  <th className="px-4 py-3 font-semibold text-slate-700">Role</th>
                  <th className="px-4 py-3 font-semibold text-slate-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((item) => (
                  <tr key={item._id} className="border-b border-slate-100">
                    <td className="px-4 py-3 font-medium text-slate-900">{item.username}</td>
                    <td className="px-4 py-3 capitalize text-slate-700">{item.role}</td>
                    <td className="px-4 py-3">
                      {item.role === 'viewer' && (
                        <button
                          onClick={() => changeRole(item._id, 'manager')}
                          className="rounded-md bg-teal-700 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                        >
                          Promote to Manager
                        </button>
                      )}

                      {item.role === 'manager' && (
                        <button
                          onClick={() => changeRole(item._id, 'viewer')}
                          className="rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                        >
                          Demote to Viewer
                        </button>
                      )}

                      {item.role === 'admin' && (
                        <span className="text-xs font-semibold text-slate-500">Admin cannot be changed here</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </PageShell>
  );
}

export default AdminPage;
