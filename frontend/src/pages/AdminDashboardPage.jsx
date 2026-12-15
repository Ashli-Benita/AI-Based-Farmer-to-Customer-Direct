import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/authStore';
import { adminApi, dashboardApi, marketApi, orderApi, transparencyApi } from '../services/api';

/**
 * Administrator Governance Dashboard:
 * - View live platform metrics
 * - Verify / unverify Village Digital Assistants
 * - Publish verified Market Prices (`market_prices`) & Supply Chain Observations (`price_observations`)
 * - Inspect all marketplace orders and registered accounts
 */
export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [assistants, setAssistants] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [mpForm, setMpForm] = useState({
    commodityEn: '',
    commodityTa: '',
    variety: '',
    marketName: '',
    district: '',
    priceDate: new Date().toISOString().slice(0, 10),
    minPrice: '',
    maxPrice: '',
    modalPrice: '',
    sourceName: 'TN Agmarknet / Regulated Market',
    verificationStatus: 'VERIFIED',
  });

  const [obsForm, setObsForm] = useState({
    commodityEn: '',
    variety: '',
    district: '',
    observationDate: new Date().toISOString().slice(0, 10),
    farmerSellingPrice: '',
    wholesalePrice: '',
    retailPrice: '',
    sourceName: 'District Market Survey',
    notes: '',
  });

  const refreshAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sum, asst, usr, ord] = await Promise.all([
        dashboardApi.getAdminSummary(),
        adminApi.listAssistants(),
        adminApi.listUsers(),
        orderApi.listAll(),
      ]);
      setSummary(sum);
      setAssistants(Array.isArray(asst) ? asst : []);
      setUsers(Array.isArray(usr) ? usr : []);
      setOrders(Array.isArray(ord) ? ord : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAdminData();
  }, [refreshAdminData]);

  const handleToggleVerify = async (assistantProfileId, nextState) => {
    setError('');
    setSuccessMsg('');
    try {
      await adminApi.verifyAssistant(assistantProfileId, nextState);
      setSuccessMsg(`Assistant verification updated.`);
      await refreshAdminData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddMarketPrice = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      await marketApi.add({
        ...mpForm,
        minPrice: mpForm.minPrice ? Number(mpForm.minPrice) : null,
        maxPrice: mpForm.maxPrice ? Number(mpForm.maxPrice) : null,
        modalPrice: Number(mpForm.modalPrice),
      });
      setSuccessMsg(`Published market price for ${mpForm.commodityEn}.`);
      setMpForm((prev) => ({
        ...prev,
        commodityEn: '',
        commodityTa: '',
        variety: '',
        minPrice: '',
        maxPrice: '',
        modalPrice: '',
      }));
      await refreshAdminData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddObservation = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      await transparencyApi.add({
        ...obsForm,
        farmerSellingPrice: obsForm.farmerSellingPrice ? Number(obsForm.farmerSellingPrice) : null,
        wholesalePrice: obsForm.wholesalePrice ? Number(obsForm.wholesalePrice) : null,
        retailPrice: obsForm.retailPrice ? Number(obsForm.retailPrice) : null,
      });
      setSuccessMsg(`Published transparency observation for ${obsForm.commodityEn}.`);
      setObsForm((prev) => ({
        ...prev,
        commodityEn: '',
        variety: '',
        farmerSellingPrice: '',
        wholesalePrice: '',
        retailPrice: '',
        notes: '',
      }));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-900 to-emerald-700 p-6 text-white shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Administrator Governance Console
        </span>
        <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
          FarmLink Operations &amp; Verification Dashboard
        </h1>
        <p className="mt-1 text-sm text-emerald-100">
          Signed in as {user?.fullName} • Manage Village Assistant verification, market reference
          data, and orders.
        </p>
      </div>

      {summary && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {Object.entries(summary.metrics || {}).map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {k.replace(/([A-Z])/g, ' $1')}
              </p>
              <p className="mt-1 text-xl font-extrabold text-emerald-900">{String(v)}</p>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="mt-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {successMsg && (
        <div className="mt-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Village Assistant Verification */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <UserCheck className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <span>Village Digital Assistants ({assistants.length})</span>
        </h2>
        {loading ? (
          <div className="mt-4 h-24 animate-pulse rounded-xl bg-slate-100" />
        ) : assistants.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No village assistants registered yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="pb-2 pr-4 font-semibold">Code</th>
                  <th className="pb-2 pr-4 font-semibold">Name &amp; Phone</th>
                  <th className="pb-2 pr-4 font-semibold">Assigned Area</th>
                  <th className="pb-2 pr-4 font-semibold">Farmers / Actions</th>
                  <th className="pb-2 font-semibold">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assistants.map((a) => (
                  <tr key={a.assistantProfileId}>
                    <td className="py-2.5 pr-4 font-bold text-emerald-900">{a.assistantCode}</td>
                    <td className="py-2.5 pr-4">
                      {a.fullName} ({a.phone})
                    </td>
                    <td className="py-2.5 pr-4">
                      {a.assignedVillage}, {a.assignedDistrict}
                    </td>
                    <td className="py-2.5 pr-4">
                      {a.farmersRegistered} farmers • {a.totalActions} actions
                    </td>
                    <td className="py-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleVerify(a.assistantProfileId, !a.verifiedByAdmin)
                        }
                        className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                          a.verifiedByAdmin
                            ? 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200'
                            : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                        }`}
                      >
                        {a.verifiedByAdmin ? 'Verified (Click to Revoke)' : 'Pending (Click to Verify)'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Publish Market Price & Transparency Observation */}
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <Database className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <span>Publish Market Price Record</span>
          </h2>
          <form onSubmit={handleAddMarketPrice} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Commodity (English)"
                value={mpForm.commodityEn}
                onChange={(e) => setMpForm({ ...mpForm, commodityEn: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Tamil Name (optional)"
                value={mpForm.commodityTa}
                onChange={(e) => setMpForm({ ...mpForm, commodityTa: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Market Name"
                value={mpForm.marketName}
                onChange={(e) => setMpForm({ ...mpForm, marketName: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="District"
                value={mpForm.district}
                onChange={(e) => setMpForm({ ...mpForm, district: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <input
                type="date"
                required
                value={mpForm.priceDate}
                onChange={(e) => setMpForm({ ...mpForm, priceDate: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.5"
                placeholder="Min ₹"
                value={mpForm.minPrice}
                onChange={(e) => setMpForm({ ...mpForm, minPrice: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.5"
                required
                placeholder="Modal ₹"
                value={mpForm.modalPrice}
                onChange={(e) => setMpForm({ ...mpForm, modalPrice: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.5"
                placeholder="Max ₹"
                value={mpForm.maxPrice}
                onChange={(e) => setMpForm({ ...mpForm, maxPrice: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Source Name"
              value={mpForm.sourceName}
              onChange={(e) => setMpForm({ ...mpForm, sourceName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Save Market Price
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <Database className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <span>Publish Supply Chain Observation</span>
          </h2>
          <form onSubmit={handleAddObservation} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                placeholder="Commodity"
                value={obsForm.commodityEn}
                onChange={(e) => setObsForm({ ...obsForm, commodityEn: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="District"
                value={obsForm.district}
                onChange={(e) => setObsForm({ ...obsForm, district: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="date"
                required
                value={obsForm.observationDate}
                onChange={(e) => setObsForm({ ...obsForm, observationDate: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="number"
                step="0.5"
                placeholder="Farmer ₹"
                value={obsForm.farmerSellingPrice}
                onChange={(e) => setObsForm({ ...obsForm, farmerSellingPrice: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.5"
                placeholder="Wholesale ₹"
                value={obsForm.wholesalePrice}
                onChange={(e) => setObsForm({ ...obsForm, wholesalePrice: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.5"
                placeholder="Retail ₹"
                value={obsForm.retailPrice}
                onChange={(e) => setObsForm({ ...obsForm, retailPrice: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Source Name"
              value={obsForm.sourceName}
              onChange={(e) => setObsForm({ ...obsForm, sourceName: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Context / Logistics Notes"
              value={obsForm.notes}
              onChange={(e) => setObsForm({ ...obsForm, notes: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Save Transparency Observation
            </button>
          </form>
        </section>
      </div>

      {/* Users & Orders Summary */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
          <Users className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          <span>Registered Users ({users.length}) • Total Orders ({orders.length})</span>
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="pb-2 pr-4 font-semibold">Name</th>
                <th className="pb-2 pr-4 font-semibold">Phone</th>
                <th className="pb-2 pr-4 font-semibold">Role</th>
                <th className="pb-2 font-semibold">Language</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.slice(0, 15).map((u) => (
                <tr key={u.id}>
                  <td className="py-2 pr-4 font-semibold text-slate-900">{u.fullName}</td>
                  <td className="py-2 pr-4 text-slate-700">{u.phone}</td>
                  <td className="py-2 pr-4">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-2 text-slate-600">{u.preferredLanguage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
