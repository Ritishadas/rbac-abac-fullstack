import { Link } from 'react-router-dom';
import PageShell from '../components/PageShell';

function Home() {
  return (
    <PageShell>
      <section className="rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Learning Project</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-950">Welcome to the RBAC Company Portal</h1>
        <p className="mt-4 max-w-2xl text-slate-600">
          Register as a viewer, login with a JWT-backed session, and manage category inventory through role-based access rules.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/login" className="rounded-md bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
            Login
          </Link>
          <Link to="/register" className="rounded-md border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100">
            Register
          </Link>
        </div>
      </section>
    </PageShell>
  );
}

export default Home;
