import { useEffect, useState } from 'react';
import api from '../api/axios';
import PageShell from '../components/PageShell';

function RolePage({ page }) {
  const [message, setMessage] = useState('Loading...');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadPage = async () => {
      try {
        const res = await api.get(`/pages/${page}`);
        setMessage(res.data.message);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load page');
      }
    };

    loadPage();
  }, [page]);

  return (
    <PageShell>
      <section className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
        {error ? (
          <p className="text-red-700">{error}</p>
        ) : (
          <h1 className="text-3xl font-bold text-slate-950">{message}</h1>
        )}
      </section>
    </PageShell>
  );
}

export default RolePage;
