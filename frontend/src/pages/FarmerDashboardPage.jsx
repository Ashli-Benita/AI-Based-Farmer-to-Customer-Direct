import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BrainCircuit,
  CheckCircle2,
  Edit3,
  Mic,
  PackageCheck,
  Plus,
  ShieldCheck,
  Sprout,
  Trash2,
} from 'lucide-react';
import SimpleNumberStepper from '../components/SimpleNumberStepper';
import SpeakButton from '../components/SpeakButton';
import StatusBadge from '../components/StatusBadge';
import VisualCropPicker from '../components/VisualCropPicker';
import { useAuth } from '../context/authStore';
import { categoryApi, dashboardApi, marketApi, orderApi, productApi } from '../services/api';

const AVAILABILITY_OPTIONS = [
  { value: 'AVAILABLE', label: 'Available (விற்பனைக்கு உள்ளது)' },
  { value: 'LOW_STOCK', label: 'Low Stock (குறைந்த இருப்பு)' },
  { value: 'SOLD_OUT', label: 'Sold Out (விற்றுத் தீர்ந்தது)' },
  { value: 'INACTIVE', label: 'Inactive (செயலற்றது)' },
];

const UNITS = ['kg', 'quintal', 'bag', 'bunch', 'dozen', 'litre'];

/**
 * Farmer Dashboard (Phase 5): combines live farmer summary metrics with
 * a minimal-typing produce listing form and full listing management.
 */
export default function FarmerDashboardPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [listings, setListings] = useState([]);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [priceHint, setPriceHint] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    categoryId: '',
    nameEn: searchParams.get('crop') || '',
    nameTa: '',
    variety: '',
    quantity: '',
    unit: 'kg',
    expectedPricePerUnit: searchParams.get('price') || '',
    locationVillage: user?.profile?.village || '',
    locationDistrict: user?.profile?.district || '',
    availabilityStatus: 'AVAILABLE',
  });

  const handleSuggestPrice = async () => {
    const queryCrop = form.nameEn.trim();
    if (!queryCrop) {
      setError('Enter or tap a crop name first to get an AI price suggestion.');
      return;
    }
    setError('');
    setPriceHint('Checking market prices & AI model...');
    try {
      const rec = await marketApi.recommend({
        commodity: queryCrop,
        variety: form.variety,
        district: form.locationDistrict,
      });
      if (rec?.recommendedModal) {
        const modal = Number(rec.recommendedModal).toFixed(2);
        setForm((prev) => ({
          ...prev,
          expectedPricePerUnit: modal,
        }));
        setPriceHint(
          `Suggested ₹${Number(rec.recommendedMin).toFixed(2)}–₹${Number(rec.recommendedMax).toFixed(2)}/${rec.unit} (Modal ₹${modal}, ${rec.methodUsed}, Source: ${rec.sourceName})`
        );
      } else {
        setPriceHint('No historical market benchmark found for this crop.');
      }
    } catch (err) {
      setPriceHint('');
      setError(err.message);
    }
  };

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sumData, catData, myProducts, farmerOrders] = await Promise.all([
        dashboardApi.getFarmerSummary(),
        categoryApi.list(),
        productApi.listMyProducts(),
        orderApi.listFarmer().catch(() => []),
      ]);
      setSummary(sumData);
      const catList = Array.isArray(catData) ? catData : [];
      setCategories(catList);
      setListings(Array.isArray(myProducts) ? myProducts : []);
      const pending = Array.isArray(farmerOrders)
        ? farmerOrders.filter((o) => o.orderStatus === 'PENDING').length
        : 0;
      setPendingOrdersCount(pending);
      setForm((prev) => ({
        ...prev,
        categoryId: prev.categoryId || (catList[0]?.id ? String(catList[0].id) : ''),
        locationVillage: prev.locationVillage || user?.profile?.village || '',
        locationDistrict: prev.locationDistrict || user?.profile?.district || '',
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      categoryId: categories[0]?.id ? String(categories[0].id) : '',
      nameEn: '',
      nameTa: '',
      variety: '',
      quantity: '',
      unit: 'kg',
      expectedPricePerUnit: '',
      locationVillage: user?.profile?.village || '',
      locationDistrict: user?.profile?.district || '',
      availabilityStatus: 'AVAILABLE',
    });
  };

  const handleEditClick = (item) => {
    setEditingId(item.id);
    setSuccessMsg('');
    setError('');
    setForm({
      categoryId: String(item.categoryId),
      nameEn: item.nameEn || '',
      nameTa: item.nameTa || '',
      variety: item.variety || '',
      quantity: String(item.quantity),
      unit: item.unit || 'kg',
      expectedPricePerUnit: String(item.expectedPricePerUnit),
      locationVillage: item.locationVillage || '',
      locationDistrict: item.locationDistrict || '',
      availabilityStatus: item.availabilityStatus || 'AVAILABLE',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!form.categoryId || !form.nameEn.trim() || Number(form.quantity) <= 0 || Number(form.expectedPricePerUnit) <= 0) {
      setError('Please select a category and enter crop name, quantity (> 0), and price (> 0).');
      return;
    }

    const payload = {
      categoryId: Number(form.categoryId),
      nameEn: form.nameEn.trim(),
      nameTa: form.nameTa.trim() || null,
      variety: form.variety.trim() || null,
      quantity: Number(form.quantity),
      unit: form.unit,
      expectedPricePerUnit: Number(form.expectedPricePerUnit),
      locationVillage: form.locationVillage.trim() || null,
      locationDistrict: form.locationDistrict.trim() || null,
      availabilityStatus: form.availabilityStatus,
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await productApi.update(editingId, payload);
        setSuccessMsg('Listing updated successfully in MySQL.');
      } else {
        await productApi.create(payload);
        setSuccessMsg('New produce listing published to the live marketplace!');
      }
      resetForm();
      await refreshData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (productId, newStatus) => {
    setError('');
    setSuccessMsg('');
    try {
      await productApi.updateAvailability(productId, newStatus);
      setSuccessMsg('Availability status updated.');
      await refreshData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeactivate = async (productId) => {
    setError('');
    setSuccessMsg('');
    try {
      await productApi.deactivate(productId);
      setSuccessMsg('Listing marked as INACTIVE.');
      await refreshData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-800 to-emerald-700 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Farmer Portal • விவசாயி டாஷ்போர்டு
            </span>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              {summary?.welcomeTitle || `Welcome, ${user?.fullName}`}
            </h1>
            <p className="mt-1 text-sm text-emerald-100">
              {user?.fullName} ({user?.phone}) •{' '}
              {[user?.profile?.village, user?.profile?.district].filter(Boolean).join(', ')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <SpeakButton
              size="lg"
              text={`வணக்கம் ${user?.fullName}. உங்களிடம் ${summary?.metrics?.myActiveListings ?? 0} விளைபொருட்கள் விற்பனைக்கு உள்ளன. ${pendingOrdersCount} புதிய ஆர்டர்கள் உள்ளன.`}
              label="தமிழில் கேளுங்கள்"
              className="border-white/30 bg-white text-emerald-900 hover:bg-emerald-50"
            />
            <Link
              to="/easy-sell"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-300"
            >
              <Sprout className="h-4 w-4" aria-hidden="true" />
              <span>Easy 3-Step Sell</span>
            </Link>
            <Link
              to="/voice-assistant"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
            >
              <Mic className="h-4 w-4" aria-hidden="true" />
              <span>Tamil Voice</span>
            </Link>
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-emerald-900/40 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900/60"
            >
              <PackageCheck className="h-4 w-4" aria-hidden="true" />
              <span>Orders ({pendingOrdersCount})</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Big Farmer-Friendly Action Tiles */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Link
          to="/easy-sell"
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 p-4 text-center transition hover:border-emerald-500 hover:bg-emerald-50"
        >
          <span className="text-2xl" role="img" aria-hidden="true">🥬</span>
          <span className="mt-1.5 text-sm font-extrabold text-emerald-950">படத்தைத் தொட்டு விற்க</span>
          <span className="text-[11px] font-medium text-emerald-800">Easy 3-Step Picture Sell</span>
        </Link>
        <Link
          to="/voice-assistant"
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-emerald-200 bg-white p-4 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40"
        >
          <span className="text-2xl" role="img" aria-hidden="true">🎤</span>
          <span className="mt-1.5 text-sm font-extrabold text-slate-900">குரலில் சொல்லி விற்க</span>
          <span className="text-[11px] font-medium text-slate-600">Tamil Voice Assistant</span>
        </Link>
        <Link
          to="/orders"
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-emerald-200 bg-white p-4 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40"
        >
          <span className="text-2xl" role="img" aria-hidden="true">📦</span>
          <span className="mt-1.5 text-sm font-extrabold text-slate-900">
            வந்த ஆர்டர்கள் ({pendingOrdersCount})
          </span>
          <span className="text-[11px] font-medium text-slate-600">Incoming Direct Orders</span>
        </Link>
        <Link
          to="/price-recommendation"
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-emerald-200 bg-white p-4 text-center transition hover:border-emerald-500 hover:bg-emerald-50/40"
        >
          <span className="text-2xl" role="img" aria-hidden="true">🤖</span>
          <span className="mt-1.5 text-sm font-extrabold text-slate-900">AI சந்தை விலை</span>
          <span className="text-[11px] font-medium text-slate-600">Check Fair Market Price</span>
        </Link>
      </div>

      {/* Live Metrics */}
      {summary && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: 'My Total Listings', value: summary.metrics?.myTotalListings ?? 0 },
            { label: 'Active in Market', value: summary.metrics?.myActiveListings ?? 0 },
            { label: 'Categories', value: summary.metrics?.availableCategories ?? 0 },
            { label: 'Village', value: summary.metrics?.village ?? '-' },
            { label: 'District', value: summary.metrics?.district ?? '-' },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {card.label}
              </p>
              <p className="mt-1.5 text-xl font-extrabold text-emerald-900">{String(card.value)}</p>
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

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Add / Edit Listing Form */}
        <section className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Plus className="h-5 w-5 text-emerald-700" aria-hidden="true" />
              <span>{editingId ? 'Edit Produce Listing' : 'Add Produce Listing'}</span>
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <p className="mt-1 text-xs text-slate-500">
            பயிர் படத்தைத் தொட்டால் பெயர் மற்றும் பிரிவு தானாக நிரப்பப்படும் (Zero typing needed):
          </p>
          <div className="mt-3">
            <VisualCropPicker
              selectedNameEn={form.nameEn}
              categories={categories}
              onSelectCrop={(crop) =>
                setForm((prev) => ({
                  ...prev,
                  categoryId: crop.categoryId || prev.categoryId,
                  nameEn: crop.nameEn,
                  nameTa: crop.nameTa,
                  variety: crop.variety,
                  unit: crop.unit || 'kg',
                }))
              }
            />
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="farmer-category" className="block text-sm font-semibold text-slate-700">
                Category (பிரிவு)
              </label>
              <select
                id="farmer-category"
                name="categoryId"
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nameEn} ({cat.nameTa})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="farmer-name-en" className="block text-sm font-semibold text-slate-700">
                  Crop Name (English)
                </label>
                <input
                  id="farmer-name-en"
                  name="nameEn"
                  type="text"
                  required
                  value={form.nameEn}
                  onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                  placeholder="e.g. Country Tomato"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="farmer-name-ta" className="block text-sm font-semibold text-slate-700">
                  Tamil Name (தமிழ்)
                </label>
                <input
                  id="farmer-name-ta"
                  name="nameTa"
                  type="text"
                  value={form.nameTa}
                  onChange={(e) => setForm({ ...form, nameTa: e.target.value })}
                  placeholder="e.g. நாட்டுத் தக்காளி"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="farmer-variety" className="block text-sm font-semibold text-slate-700">
                Variety <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="farmer-variety"
                name="variety"
                type="text"
                value={form.variety}
                onChange={(e) => setForm({ ...form, variety: e.target.value })}
                placeholder="e.g. Nattu Thakkali"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div className="grid gap-3">
              <SimpleNumberStepper
                id="farmer-quantity"
                name="quantity"
                label={`அளவு / Quantity (${form.unit})`}
                value={form.quantity}
                onChange={(val) => setForm({ ...form, quantity: val })}
                step={5}
                min={0.1}
                presets={[10, 25, 50, 100]}
                unitLabel={form.unit}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <SimpleNumberStepper
                  id="farmer-price"
                  name="expectedPricePerUnit"
                  label={`விலை / Price (₹ per ${form.unit})`}
                  value={form.expectedPricePerUnit}
                  onChange={(val) => setForm({ ...form, expectedPricePerUnit: val })}
                  step={2}
                  min={0.5}
                  presets={[20, 30, 40, 60]}
                  prefix="₹"
                />

                <div>
                  <label htmlFor="farmer-unit" className="block text-sm font-semibold text-slate-700">
                    Unit (அளவீடு)
                  </label>
                  <select
                    id="farmer-unit"
                    name="unit"
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="mt-1.5 h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold focus:border-emerald-600 focus:outline-none"
                  >
                    {UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-100 bg-emerald-50/60 px-3 py-2 text-xs">
              <button
                type="button"
                onClick={handleSuggestPrice}
                className="inline-flex items-center gap-1.5 font-semibold text-emerald-900 hover:underline"
              >
                <BrainCircuit className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span>Suggest Fair Price with AI</span>
              </button>
              {priceHint && <span className="text-emerald-900">{priceHint}</span>}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="farmer-village" className="block text-sm font-semibold text-slate-700">
                  Village
                </label>
                <input
                  id="farmer-village"
                  name="locationVillage"
                  type="text"
                  value={form.locationVillage}
                  onChange={(e) => setForm({ ...form, locationVillage: e.target.value })}
                  placeholder="Oddanchatram"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="farmer-district" className="block text-sm font-semibold text-slate-700">
                  District
                </label>
                <input
                  id="farmer-district"
                  name="locationDistrict"
                  type="text"
                  value={form.locationDistrict}
                  onChange={(e) => setForm({ ...form, locationDistrict: e.target.value })}
                  placeholder="Dindigul"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="farmer-availability" className="block text-sm font-semibold text-slate-700">
                Availability
              </label>
              <select
                id="farmer-availability"
                name="availabilityStatus"
                value={form.availabilityStatus}
                onChange={(e) => setForm({ ...form, availabilityStatus: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              >
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-60"
            >
              {submitting
                ? 'Saving to MySQL...'
                : editingId
                  ? 'Save Changes'
                  : 'Publish Farm Listing'}
            </button>
          </form>
        </section>

        {/* Farmer's Existing Listings */}
        <section className="lg:col-span-7">
          <h2 className="text-lg font-extrabold text-slate-900">
            My Farm Produce Listings ({listings.length})
          </h2>

          {loading ? (
            <div className="mt-4 space-y-3">
              {[1, 2].map((n) => (
                <div key={n} className="h-32 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/30 p-8 text-center">
              <Sprout className="mx-auto h-9 w-9 text-emerald-600" aria-hidden="true" />
              <p className="mt-2 font-semibold text-slate-900">No produce listed yet</p>
              <p className="mt-1 text-sm text-slate-600">
                Use the form on the left (or tap a quick crop chip) to publish your first farm
                listing.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {listings.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-slate-900">{item.nameEn}</h3>
                        {item.nameTa && (
                          <span className="text-sm font-semibold text-emerald-700">
                            ({item.nameTa})
                          </span>
                        )}
                        <StatusBadge status={item.availabilityStatus} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.categoryNameEn}
                        {item.variety ? ` • Variety: ${item.variety}` : ''} •{' '}
                        {[item.locationVillage, item.locationDistrict].filter(Boolean).join(', ')}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-extrabold text-emerald-900">
                        ₹{Number(item.expectedPricePerUnit).toFixed(2)} / {item.unit}
                      </p>
                      <p className="text-xs font-semibold text-slate-600">
                        Qty: {item.quantity} {item.unit}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { status: 'AVAILABLE', label: '🟢 உள்ளது', activeCls: 'bg-emerald-700 text-white border-emerald-700' },
                        { status: 'LOW_STOCK', label: '🟡 குறைவு', activeCls: 'bg-amber-600 text-white border-amber-600' },
                        { status: 'SOLD_OUT', label: '🔴 முடிந்தது', activeCls: 'bg-rose-700 text-white border-rose-700' },
                      ].map((pill) => (
                        <button
                          key={pill.status}
                          type="button"
                          onClick={() => handleStatusChange(item.id, pill.status)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                            item.availabilityStatus === pill.status
                              ? pill.activeCls
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {pill.label}
                        </button>
                      ))}
                      <SpeakButton
                        text={`${item.nameTa || item.nameEn}, ${item.quantity} ${item.unit}, ஒரு ${item.unit} விலை ${item.expectedPricePerUnit} ரூபாய்.`}
                        label="கேள்"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/products/${item.id}`}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        View
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleEditClick(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      {item.availabilityStatus !== 'INACTIVE' && (
                        <button
                          type="button"
                          onClick={() => handleDeactivate(item.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Deactivate</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
