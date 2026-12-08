import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { ROLE_HOME_ROUTE, useAuth } from '../context/authStore';

/**
 * Guards routes by authentication status and allowed user roles.
 */
export default function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm font-medium text-slate-600">
        Verifying your FarmLink session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const homeRoute = ROLE_HOME_ROUTE[user.role] || '/';
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-amber-700" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">Access Restricted for Your Role</h1>
          <p className="mt-2 text-sm text-slate-700">
            You are signed in as <strong>{user.role}</strong>, which does not have permission to
            open this dashboard.
          </p>
          <Link
            to={homeRoute}
            className="mt-6 inline-block rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Go to Your Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
