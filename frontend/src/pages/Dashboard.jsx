import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import PageShell from '../components/PageShell';
import { roleLinks } from '../utils/auth';

function Dashboard({ user, setUser }) {
  const navigate = useNavigate();
  const links = roleLinks[user?.role] || [];

  const logout = async () => {
    try {
      await api.post('/logout');
    } finally {
      setUser(null);
      navigate('/login');
    }
  };

  return (
    <PageShell>
      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-950">Dashboard</h1>
            <p className="mt-2 text-slate-600">Username: <span className="font-semibold">{user.username}</span></p>
            <p className="text-slate-600">Role: <span className="font-semibold capitalize">{user.role}</span></p>
          </div>
          <button
            onClick={logout}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
          >
            Logout
          </button>
        </div>

        <div className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Allowed pages</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="rounded-md border border-slate-200 p-4 font-semibold text-slate-800 hover:border-teal-600 hover:bg-teal-50"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}

export default Dashboard;
