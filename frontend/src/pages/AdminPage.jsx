import { useEffect, useState } from 'react';
import api from '../api/axios';
import PageShell from '../components/PageShell';

function AdminPage() {
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState('Loading users...');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [usersRes, categoriesRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/categories')
      ]);

      setUsers(usersRes.data.users);
      setCategories(categoriesRes.data.categories);
      setError('');
      setMessage('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load admin data');
      setMessage('');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const changeRole = async (userId, role) => {
    setError('');

    try {
      await api.patch(`/admin/users/${userId}/role`, { role });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update role');
    }
  };

  const assignManager = async (categoryId, managerId) => {
    setError('');

    try {
      await api.patch(`/categories/${categoryId}/assign-manager`, { managerId });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not assign manager');
    }
  };

  const managers = users.filter((user) => user.role === 'manager');

  return (
    <PageShell>
      <section className="space-y-6">
        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-950">Admin Control Center</h1>
              <p className="mt-2 text-sm text-slate-600">Manage roles and assign exactly one manager to each category.</p>
            </div>
          </div>

          {message && <p className="mt-6 text-slate-600">{message}</p>}
          {error && <p className="mt-6 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-slate-950">Category Managers</h2>
            <p className="mt-2 text-sm text-slate-600">A manager can only own one category at a time.</p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {categories.map((category) => (
              <div key={category._id} className="rounded-lg border border-slate-200 p-4">
                <h3 className="text-lg font-semibold text-slate-900">{category.name}</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Current manager: {category.assignedManager?.username || 'Unassigned'}
                </p>

                <label className="mt-4 block">
                  <span className="text-sm font-medium text-slate-700">Assign manager</span>
                  <select
                    className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-teal-600"
                    value={category.assignedManager?._id || ''}
                    onChange={(e) => assignManager(category._id, e.target.value)}
                    disabled={managers.length === 0}
                  >
                    <option value="" disabled>{managers.length === 0 ? 'No managers available' : 'Select manager'}</option>
                    {managers.map((manager) => (
                      <option key={manager._id} value={manager._id}>
                        {manager.username}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-950">User Roles</h2>
              <p className="mt-2 text-sm text-slate-600">Promote viewers to managers or demote managers back to viewers.</p>
            </div>
          </div>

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
      </section>
    </PageShell>
  );
}

export default AdminPage;
