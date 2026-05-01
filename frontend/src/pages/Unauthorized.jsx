import { Link } from 'react-router-dom';
import PageShell from '../components/PageShell';

function Unauthorized() {
  return (
    <PageShell>
      <section className="rounded-lg border border-red-100 bg-white p-8 text-center shadow-sm">
        <h1 className="text-3xl font-bold text-red-700">Access Denied</h1>
        <p className="mt-3 text-slate-600">Your role is not allowed to open this page.</p>
        <Link to="/dashboard" className="mt-6 inline-block rounded-md bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
          Back to Dashboard
        </Link>
      </section>
    </PageShell>
  );
}

export default Unauthorized;
