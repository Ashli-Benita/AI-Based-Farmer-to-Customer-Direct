import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, BarChart3, Filter, Info } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatusBadge from '../components/StatusBadge';
import { transparencyApi } from '../services/api';

/**
 * Supply Chain Price Transparency Dashboard (Phase 10):
 * Compares farmer selling prices against verified, estimated, or unavailable
 * wholesale and retail price observations, with explicit source & date attribution.
 */
export default function TransparencyPage() {
  const [observations, setObservations] = useState([]);
  const [commodity, setCommodity] = useState('');
  const [district, setDistrict] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadObservations = useCallback(async (filters) => {
    setLoading(true);
    setError('');
    try {
      const data = await transparencyApi.list(filters);
      setObservations(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadObservations({ commodity: '', district: '' });
  }, [loadObservations]);

  const handleFilter = (e) => {
    e.preventDefault();
    loadObservations({ commodity, district });
  };

  const chartData = observations.map((obs) => ({
    name: `${obs.commodityEn} (${obs.district})`,
    farmerPrice: obs.farmerSellingPrice !== null ? Number(obs.farmerSellingPrice) : null,
    liveFarmLinkAvg: obs.livePlatformFarmerAvg !== null ? Number(obs.livePlatformFarmerAvg) : null,
    wholesalePrice: obs.wholesalePrice !== null ? Number(obs.wholesalePrice) : null,
    retailPrice: obs.retailPrice !== null ? Number(obs.retailPrice) : null,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-800 to-emerald-700 p-6 text-white shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
          <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
          Module 4 • Supply Chain Price Transparency
        </span>
        <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
          Supply Chain Price Transparency (விலை வெளிப்படைத்தன்மை)
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-emerald-100">
          Compare farmer farm-gate prices, live FarmLink listing averages, wholesale rates, and
          retail observations. Every value is labeled Verified, Estimated, or Unavailable along with
          its source and date.
        </p>
      </div>

      {/* Honest Methodology Callout */}
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs text-emerald-950 sm:text-sm">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
        <p>
          <strong>Supply Chain Note:</strong> Price differences between farm-gate and retail stages
          include real logistics, cold storage, grading, spoilage, and distribution costs. FarmLink
          never presents estimated price spreads as pure intermediary profit.
        </p>
      </div>

      {/* Filter Form */}
      <form
        onSubmit={handleFilter}
        className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-12"
      >
        <div className="sm:col-span-5">
          <input
            id="trans-commodity"
            name="commodity"
            aria-label="Filter by commodity"
            type="text"
            value={commodity}
            onChange={(e) => setCommodity(e.target.value)}
            placeholder="Filter by crop (e.g. Country Tomato, Turmeric)"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
        <div className="sm:col-span-4">
          <input
            id="trans-district"
            name="district"
            aria-label="Filter by district"
            type="text"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder="Filter by district (e.g. Dindigul, Erode)"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
        <div className="flex gap-2 sm:col-span-3">
          <button
            type="submit"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <Filter className="h-4 w-4" aria-hidden="true" />
            <span>Filter</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCommodity('');
              setDistrict('');
              loadObservations({ commodity: '', district: '' });
            }}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Reset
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
        <div className="mt-8 h-72 animate-pulse rounded-2xl bg-slate-100" />
      ) : observations.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">
          No supply chain price observations match your filters.
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {/* Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-extrabold text-slate-900">
              Farm-Gate vs. Wholesale vs. Retail Price Comparison (₹ / kg)
            </h2>
            <div className="mt-4 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="farmerPrice" name="Farmer Selling (₹)" fill="#047857" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="liveFarmLinkAvg" name="Live FarmLink Avg (₹)" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="wholesalePrice" name="Wholesale (₹)" fill="#d97706" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="retailPrice" name="Retail (₹)" fill="#334155" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Detailed Verification Table */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-extrabold text-slate-900">
              Observation Details &amp; Verification Status
            </h2>
            <div className="mt-4 space-y-4">
              {observations.map((obs) => (
                <div
                  key={obs.id}
                  className="rounded-2xl border border-slate-200 p-4 transition hover:border-emerald-200"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        {obs.commodityEn}
                        {obs.variety ? ` (${obs.variety})` : ''} — {obs.district}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Source: <strong>{obs.sourceName}</strong> • Date:{' '}
                        <strong>{obs.observationDate}</strong>
                      </p>
                    </div>
                    {obs.livePlatformFarmerAvg !== null && (
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
                        Live FarmLink Avg: ₹{Number(obs.livePlatformFarmerAvg).toFixed(2)}/{obs.unit}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-600">Farmer Selling</span>
                        <StatusBadge status={obs.farmerPriceStatus} />
                      </div>
                      <p className="mt-1.5 text-lg font-extrabold text-emerald-900">
                        {obs.farmerSellingPrice !== null
                          ? `₹${Number(obs.farmerSellingPrice).toFixed(2)}/${obs.unit}`
                          : 'Unavailable'}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-600">Wholesale Market</span>
                        <StatusBadge status={obs.wholesalePriceStatus} />
                      </div>
                      <p className="mt-1.5 text-lg font-extrabold text-amber-800">
                        {obs.wholesalePrice !== null
                          ? `₹${Number(obs.wholesalePrice).toFixed(2)}/${obs.unit}`
                          : 'Unavailable'}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-600">Retail Price</span>
                        <StatusBadge status={obs.retailPriceStatus} />
                      </div>
                      <p className="mt-1.5 text-lg font-extrabold text-slate-900">
                        {obs.retailPrice !== null
                          ? `₹${Number(obs.retailPrice).toFixed(2)}/${obs.unit}`
                          : 'Unavailable'}
                      </p>
                    </div>
                  </div>

                  {obs.notes && (
                    <p className="mt-3 text-xs text-slate-600">
                      <strong>Context:</strong> {obs.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
