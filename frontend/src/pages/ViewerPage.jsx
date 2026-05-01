import { useEffect, useState } from 'react';
import api from '../api/axios';
import PageShell from '../components/PageShell';

function ViewerPage() {
  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState('Loading viewer dashboard...');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadItems = async () => {
      try {
        const res = await api.get('/items');
        setCategories(res.data.categories);
        setError('');
        setMessage('');
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load viewer dashboard');
        setMessage('');
      }
    };

    loadItems();
  }, []);

  const totalItems = categories.reduce((count, category) => count + category.items.length, 0);

  return (
    <PageShell>
      <section className="space-y-6">
        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Read Only</p>
          <h1 className="mt-2 text-2xl font-bold text-slate-950">Viewer Dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">
            Browse all items grouped by category. This page is intentionally view-only.
          </p>
        </section>

        {message && <p className="text-slate-600">{message}</p>}
        {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {!message && !error && (
          <>
            <section className="grid gap-4 md:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Categories</p>
                <p className="mt-2 text-3xl font-bold text-slate-950">{categories.length}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Total items</p>
                <p className="mt-2 text-3xl font-bold text-slate-950">{totalItems}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Managed categories</p>
                <p className="mt-2 text-3xl font-bold text-slate-950">
                  {categories.filter((category) => category.assignedManager).length}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Unassigned</p>
                <p className="mt-2 text-3xl font-bold text-slate-950">
                  {categories.filter((category) => !category.assignedManager).length}
                </p>
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-3">
              {categories.map((category) => (
                <article key={category._id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-slate-950">{category.name}</h2>
                      <p className="mt-1 text-sm text-slate-600">
                        Manager: {category.assignedManager?.username || 'Unassigned'}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                      {category.items.length} item{category.items.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    {category.items.length === 0 ? (
                      <p className="text-sm text-slate-500">No items available.</p>
                    ) : (
                      category.items.map((item) => (
                        <div key={item._id} className="rounded-md border border-slate-200 px-3 py-3">
                          <p className="font-semibold text-slate-900">{item.name}</p>
                        </div>
                      ))
                    )}
                  </div>
                </article>
              ))}
            </section>
          </>
        )}
      </section>
    </PageShell>
  );
}

export default ViewerPage;
