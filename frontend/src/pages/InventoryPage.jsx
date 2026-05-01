import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import PageShell from '../components/PageShell';

const emptyItemForm = { name: '', categoryId: '' };

function InventoryPage({ user }) {
  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState('Loading inventory...');
  const [error, setError] = useState('');
  const [itemForm, setItemForm] = useState(emptyItemForm);
  const [editingItemId, setEditingItemId] = useState(null);
  const userId = user?.id || user?._id;

  const managedCategory = useMemo(
    () => categories.find((category) => category.assignedManager?._id === userId),
    [categories, userId]
  );

  const canManageItems = user?.role === 'admin' || user?.role === 'manager';
  const managerReady = user?.role !== 'manager' || Boolean(managedCategory);
  const availableCategories = user?.role === 'manager' && managedCategory ? [managedCategory] : categories;

  const loadInventory = async () => {
    try {
      const res = await api.get('/items');
      setCategories(res.data.categories);
      setError('');
      setMessage('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load inventory');
      setMessage('');
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  useEffect(() => {
    if (user?.role === 'manager' && managedCategory && !itemForm.categoryId) {
      setItemForm((current) => ({ ...current, categoryId: managedCategory._id }));
    }
  }, [managedCategory, itemForm.categoryId, user?.role]);

  const resetForm = () => {
    setEditingItemId(null);
    setItemForm({
      name: '',
      categoryId: user?.role === 'manager' && managedCategory ? managedCategory._id : ''
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!itemForm.name.trim() || !itemForm.categoryId) {
      setError('Item name and category are required');
      return;
    }

    try {
      if (editingItemId) {
        await api.put(`/items/${editingItemId}`, {
          ...itemForm,
          name: itemForm.name.trim()
        });
      } else {
        await api.post('/items', {
          ...itemForm,
          name: itemForm.name.trim()
        });
      }

      resetForm();
      await loadInventory();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save item');
    }
  };

  const startEdit = (item, categoryId) => {
    setEditingItemId(item._id);
    setItemForm({
      name: item.name,
      categoryId
    });
  };

  const deleteItem = async (itemId) => {
    setError('');

    try {
      await api.delete(`/items/${itemId}`);
      if (editingItemId === itemId) {
        resetForm();
      }
      await loadInventory();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete item');
    }
  };

  return (
    <PageShell>
      <section className="space-y-6">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-950">Category Inventory</h1>
          <p className="mt-2 text-sm text-slate-600">
            View items grouped by category. {user?.role === 'manager' ? 'You can edit only your assigned category.' : ''}
          </p>
        </div>

        {canManageItems && managerReady && (
          <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-950">{editingItemId ? 'Edit item' : 'Add item'}</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {user?.role === 'admin' ? 'Admins can manage all categories.' : 'Managers can manage only their own category.'}
                </p>
              </div>
              {editingItemId && (
                <button
                  onClick={resetForm}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-[1fr_220px_auto]">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Item name</span>
                <input
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-teal-600"
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-slate-700">Category</span>
                <select
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-teal-600"
                  value={itemForm.categoryId}
                  onChange={(e) => setItemForm({ ...itemForm, categoryId: e.target.value })}
                  disabled={user?.role === 'manager'}
                >
                  <option value="">Select category</option>
                  {availableCategories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>

              <button className="self-end rounded-md bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
                {editingItemId ? 'Save changes' : 'Create item'}
              </button>
            </form>
          </section>
        )}

        {user?.role === 'manager' && !managedCategory && (
          <section className="rounded-lg border border-amber-200 bg-amber-50 p-6 shadow-sm">
            <h2 className="text-xl font-bold text-amber-900">Manager assignment needed</h2>
            <p className="mt-2 text-sm text-amber-800">
              Your account is a manager, but no category is assigned to you yet. Ask an admin to assign you to Fruits, Flowers, or Vegetables before creating, editing, or deleting items.
            </p>
          </section>
        )}

        {message && <p className="text-slate-600">{message}</p>}
        {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <div className="grid gap-6 lg:grid-cols-3">
          {categories.map((category) => {
            const managerId = category.assignedManager?._id;
            const canEditCategory = user?.role === 'admin' || (user?.role === 'manager' && managerId === userId);

            return (
              <section key={category._id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-slate-950">{category.name}</h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Manager: {category.assignedManager?.username || 'Unassigned'}
                    </p>
                  </div>
                  {canEditCategory && (
                    <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                      Editable
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-3">
                  {category.items.length === 0 ? (
                    <p className="text-sm text-slate-500">No items yet.</p>
                  ) : (
                    category.items.map((item) => (
                      <div key={item._id} className="rounded-md border border-slate-200 px-3 py-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-slate-900">{item.name}</p>
                          </div>

                          {canEditCategory && (
                            <div className="flex gap-2">
                              <button
                                onClick={() => startEdit(item, category._id)}
                                className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deleteItem(item._id)}
                                className="rounded-md bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </section>
    </PageShell>
  );
}

export default InventoryPage;
