import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BrainCircuit,
  Calendar,
  Database,
  Info,
  Search,
  Sprout,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/authStore';
import { marketApi } from '../services/api';

const DEFAULT_COMMODITIES = [
  'Country Tomato',
  'Small Onion',
  'Ponni Raw Rice',
  'Poovan Banana',
  'Turmeric',
  'Brinjal',
  'Okra',
  'Ragi (Finger Millet)',
];

/**
 * AI-Based Price Recommendation Page (Phases 8 & 9):
 * Calls Spring Boot `/api/price-recommendation`, which queries the Python FastAPI Scikit-learn
 * microservice or transparently falls back to MySQL historical modal-price baselines.
 */
export default function PriceRecommendationPage() {
  const { user } = useAuth();
  const [commodities, setCommodities] = useState(DEFAULT_COMMODITIES);
  const [districts, setDistricts] = useState([]);

  const [commodity, setCommodity] = useState('Country Tomato');
  const [variety, setVariety] = useState('');
  const [district, setDistrict] = useState('');

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRecommendation = useCallback(async (params) => {
    setLoading(true);
    setError('');
    try {
      const data = await marketApi.recommend(params);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    marketApi
      .meta()
      .then((meta) => {
        if (Array.isArray(meta?.commodities) && meta.commodities.length > 0) {
          setCommodities(meta.commodities);
        }
        if (Array.isArray(meta?.districts)) {
          setDistricts(meta.districts);
        }
      })
      .catch(() => {});

    fetchRecommendation({ commodity: 'Country Tomato', variety: '', district: '' });
  }, [fetchRecommendation]);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchRecommendation({ commodity, variety, district });
  };

  const chartData = [...(result?.recentRecords || [])]
    .reverse()
    .map((r) => ({
      date: r.priceDate,
      market: r.district,
      minPrice: Number(r.minPrice ?? r.modalPrice),
      modalPrice: Number(r.modalPrice),
      maxPrice: Number(r.maxPrice ?? r.modalPrice),
    }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-800 to-emerald-700 p-6 text-white shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
          <BrainCircuit className="h-3.5 w-3.5" aria-hidden="true" />
          Module 3 • Historical Market Data &amp; Scikit-learn AI Model
        </span>
        <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
          AI-Based Price Recommendation (AI விலை வழிகாட்டல்)
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-emerald-100">
          Get fair farm-gate price ranges powered by our Python FastAPI + Scikit-learn model and
          historical Tamil Nadu agricultural market bulletins—with explicit source, date, and
          verification status.
        </p>
      </div>

      {/* Query Form */}
      <form
        onSubmit={handleSubmit}
        className="mt-6 grid gap-4 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-5 sm:grid-cols-12"
      >
        <div className="sm:col-span-4">
          <label htmlFor="ai-commodity" className="block text-xs font-semibold text-slate-700">
            Commodity
          </label>
          <select
            id="ai-commodity"
            name="commodity"
            value={commodity}
            onChange={(e) => setCommodity(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          >
            {commodities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="ai-district" className="block text-xs font-semibold text-slate-700">
            District <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <select
            id="ai-district"
            name="district"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          >
            <option value="">All Tamil Nadu Districts</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="ai-variety" className="block text-xs font-semibold text-slate-700">
            Variety <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="ai-variety"
            name="variety"
            type="text"
            value={variety}
            onChange={(e) => setVariety(e.target.value)}
            placeholder="e.g. Nattu Thakkali"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div className="flex items-end sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Analyze Price</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="mt-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="mt-8 h-64 animate-pulse rounded-2xl bg-slate-100" />
      ) : (
        result && (
          <div className="mt-8 space-y-8">
            {/* Recommendation Summary Card */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-900">
                    Method: {result.methodUsed}
                  </span>
                  <StatusBadge status={result.verificationStatus} />
                </div>

                <h2 className="mt-4 text-xl font-extrabold text-slate-900">
                  {result.commodityEn}
                  {result.district ? ` • ${result.district}` : ' • Tamil Nadu Reference'}
                </h2>
                <p className="mt-1 text-xs text-slate-600">{result.modelDetails}</p>

                {result.recommendedModal !== null ? (
                  <div className="mt-5 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl bg-slate-50 p-4">
                      <p className="text-xs font-semibold text-slate-500">Lower Range</p>
                      <p className="mt-1 text-2xl font-extrabold text-slate-900">
                        ₹{Number(result.recommendedMin).toFixed(2)}
                        <span className="text-xs font-medium text-slate-500">/{result.unit}</span>
                      </p>
                    </div>
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                      <p className="text-xs font-semibold text-emerald-800">Recommended Modal</p>
                      <p className="mt-1 text-2xl font-extrabold text-emerald-950">
                        ₹{Number(result.recommendedModal).toFixed(2)}
                        <span className="text-xs font-medium text-emerald-800">/{result.unit}</span>
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-4">
                      <p className="text-xs font-semibold text-slate-500">Upper Range</p>
                      <p className="mt-1 text-2xl font-extrabold text-slate-900">
                        ₹{Number(result.recommendedMax).toFixed(2)}
                        <span className="text-xs font-medium text-slate-500">/{result.unit}</span>
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    Price reference unavailable for this selection.
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Database className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    Source: <strong>{result.sourceName}</strong>
                  </span>
                  {result.latestObservationDate && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                      Latest Record: <strong>{result.latestObservationDate}</strong>
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  <span>{result.disclaimer}</span>
                </div>

                {user?.role === 'FARMER' && result.recommendedModal && (
                  <div className="mt-5">
                    <Link
                      to={`/farmer/dashboard?crop=${encodeURIComponent(result.commodityEn)}&price=${result.recommendedModal}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                    >
                      <Sprout className="h-4 w-4" aria-hidden="true" />
                      <span>Use ₹{Number(result.recommendedModal).toFixed(2)} in New Listing</span>
                    </Link>
                  </div>
                )}
              </div>

              {/* Historical Price Trend Chart */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
                <h3 className="text-base font-extrabold text-slate-900">
                  Historical Market Price Trend ({result.historicalSampleCount} records)
                </h3>
                {chartData.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-500">
                    No historical records available to chart for this crop yet.
                  </p>
                ) : (
                  <div className="mt-4 h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="maxPrice"
                          name="Max ₹"
                          stroke="#94a3b8"
                          fill="#f1f5f9"
                        />
                        <Area
                          type="monotone"
                          dataKey="modalPrice"
                          name="Modal ₹"
                          stroke="#047857"
                          fill="#d1fae5"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            {/* Historical Market Bulletins Table */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-base font-extrabold text-slate-900">
                Historical Market Records Used (`market_prices`)
              </h3>
              {result.recentRecords?.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">No market records found.</p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="pb-2 pr-4 font-semibold">Date</th>
                        <th className="pb-2 pr-4 font-semibold">Market &amp; District</th>
                        <th className="pb-2 pr-4 font-semibold">Variety</th>
                        <th className="pb-2 pr-4 font-semibold">Min – Max (₹)</th>
                        <th className="pb-2 pr-4 font-semibold">Modal Price</th>
                        <th className="pb-2 pr-4 font-semibold">Source</th>
                        <th className="pb-2 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {result.recentRecords.map((row) => (
                        <tr key={row.id}>
                          <td className="py-2.5 pr-4 text-slate-700">{row.priceDate}</td>
                          <td className="py-2.5 pr-4 font-medium text-slate-900">
                            {row.marketName}, {row.district}
                          </td>
                          <td className="py-2.5 pr-4 text-slate-600">{row.variety || '—'}</td>
                          <td className="py-2.5 pr-4 text-slate-700">
                            ₹{row.minPrice ?? '—'} – ₹{row.maxPrice ?? '—'}
                          </td>
                          <td className="py-2.5 pr-4 font-bold text-emerald-900">
                            ₹{Number(row.modalPrice).toFixed(2)}/{row.unit}
                          </td>
                          <td className="py-2.5 pr-4 text-xs text-slate-600">{row.sourceName}</td>
                          <td className="py-2.5">
                            <StatusBadge status={row.verificationStatus} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )
      )}
    </div>
  );
}
