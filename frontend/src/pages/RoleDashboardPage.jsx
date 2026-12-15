import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  BrainCircuit,
  HandHelping,
  Mic,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { useAuth } from '../context/authStore';
import { dashboardApi } from '../services/api';

const ROLE_ACTIONS = {
  FARMER: [
    { label: 'Tamil Voice Assistant (ta-IN)', to: '/voice-assistant', icon: Mic },
    { label: 'AI Price Recommendation', to: '/price-recommendation', icon: BrainCircuit },
    { label: 'Incoming Direct Orders', to: '/orders', icon: ShoppingBag },
  ],
  VILLAGE_ASSISTANT: [
    { label: 'Assisted Farmer Workflow', to: '/assistant', icon: HandHelping },
    { label: 'Tamil Voice Assistant (ta-IN)', to: '/voice-assistant', icon: Mic },
    { label: 'Supply Chain Transparency', to: '/transparency', icon: BarChart3 },
  ],
  CONSUMER: [
    { label: 'Browse Fresh Marketplace', to: '/marketplace', icon: ShoppingBag },
    { label: 'My Cart & Direct Orders', to: '/orders', icon: ShoppingBag },
    { label: 'Supply Chain Transparency', to: '/transparency', icon: BarChart3 },
  ],
  RETAILER: [
    { label: 'Bulk Marketplace Sourcing', to: '/marketplace', icon: ShoppingBag },
    { label: 'My Cart & Bulk Orders', to: '/orders', icon: ShoppingBag },
    { label: 'AI Market Price Reference', to: '/price-recommendation', icon: BrainCircuit },
  ],
  ADMIN: [
    { label: 'Admin Governance Console', to: '/admin', icon: ShieldCheck },
    { label: 'Supply Chain Transparency', to: '/transparency', icon: BarChart3 },
    { label: 'All Marketplace Orders', to: '/orders', icon: ShoppingBag },
  ],
};

function formatMetricLabel(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (char) => char.toUpperCase());
}

/**
 * Loads live role-protected dashboard metrics from Spring Boot `/api/dashboard/*`.
 */
export default function RoleDashboardPage({ roleEndpoint }) {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetcher = {
      farmer: dashboardApi.getFarmerSummary,
      assistant: dashboardApi.getAssistantSummary,
      buyer: dashboardApi.getBuyerSummary,
      admin: dashboardApi.getAdminSummary,
    }[roleEndpoint];

    if (!fetcher) {
      setError('Invalid dashboard endpoint.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    fetcher()
      .then((data) => {
        if (active) {
          setSummary(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [roleEndpoint]);

  const actions = ROLE_ACTIONS[user?.role] || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-800 to-emerald-700 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Role: {user?.role}
            </span>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              {summary?.welcomeTitle || `Welcome, ${user?.fullName}`}
            </h1>
            <p className="mt-1 text-sm text-emerald-100">
              Signed in as {user?.fullName} ({user?.phone}) • Preferred language:{' '}
              {user?.preferredLanguage === 'ta' ? 'தமிழ் (ta)' : 'English (en)'}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : (
        summary && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(summary.metrics || {}).map(([key, value]) => (
              <div
                key={key}
                className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {formatMetricLabel(key)}
                </p>
                <p className="mt-2 text-xl font-extrabold text-emerald-900">{String(value)}</p>
              </div>
            ))}
          </div>
        )
      )}

      <section className="mt-10">
        <h2 className="text-lg font-bold text-slate-900">Your Role Workflows</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.label}
                to={action.to}
                className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900">{action.label}</span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-700" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
