import { Link } from 'react-router-dom';

function PageShell({ children }) {
  return (
    <main className="min-h-screen px-4 py-8">
      <div className="mx-auto w-full max-w-4xl">
        <Link to="/" className="mb-6 inline-block text-sm font-semibold text-slate-600 hover:text-slate-900">
          RBAC Company Portal
        </Link>
        {children}
      </div>
    </main>
  );
}

export default PageShell;
