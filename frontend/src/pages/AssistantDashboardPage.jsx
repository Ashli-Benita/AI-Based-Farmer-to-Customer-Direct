import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Edit3,
  HandHelping,
  Plus,
  Search,
  ShieldCheck,
  Smartphone,
  UserPlus,
  Users,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/authStore';
import { assistantApi, categoryApi, dashboardApi } from '../services/api';

const QUICK_CROPS = [
  { nameEn: 'Country Tomato', nameTa: 'நாட்டுத் தக்காளி', variety: 'Nattu Thakkali', unit: 'kg' },
  { nameEn: 'Small Onion', nameTa: 'சின்ன வெங்காயம்', variety: 'CO-4 Shallot', unit: 'kg' },
  { nameEn: 'Ponni Raw Rice', nameTa: 'பொன்னி பச்சரிசி', variety: 'White Ponni', unit: 'kg' },
  { nameEn: 'Poovan Banana', nameTa: 'பூவன் வாழைப்பழம்', variety: 'Erode Poovan', unit: 'kg' },
];

const UNITS = ['kg', 'quintal', 'bag', 'bunch', 'dozen', 'litre'];
const AVAILABILITY_OPTIONS = ['AVAILABLE', 'LOW_STOCK', 'SOLD_OUT', 'INACTIVE'];

/**
 * Village Digital Assistant Dashboard (Phase 7):
 * - Onboard farmers without smartphones using recorded consent
 * - Create and update produce listings on behalf of a selected farmer
 * - Inspect the immutable `assistant_actions` audit log
 */
export default function AssistantDashboardPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('farmers');
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [farmerSearch, setFarmerSearch] = useState('');
  const [selectedFarmer, setSelectedFarmer] = useState(null);
  const [farmerProducts, setFarmerProducts] = useState([]);
  const [actions, setActions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Farmer registration state
  const [farmerForm, setFarmerForm] = useState({
    fullName: '',
    phone: '',
    village: user?.profile?.assignedVillage || '',
    taluk: '',
    district: user?.profile?.assignedDistrict || '',
    primaryCrops: '',
    hasSmartphone: false,
    consentGiven: false,
  });

  // Assisted product listing state
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState({
    categoryId: '',
    nameEn: '',
    nameTa: '',
    variety: '',
    quantity: '',
    unit: 'kg',
    expectedPricePerUnit: '',
    locationVillage: '',
    locationDistrict: '',
    availabilityStatus: 'AVAILABLE',
  });

  const loadCoreData = useCallback(async (searchTerm = '') => {
    setLoading(true);
    setError('');
    try {
      const [sumData, catData, farmerList, actionList] = await Promise.all([
        dashboardApi.getAssistantSummary(),
        categoryApi.list(),
        assistantApi.listFarmers({ search: searchTerm }),
        assistantApi.listActions(),
      ]);
      setSummary(sumData);
      const catArr = Array.isArray(catData) ? catData : [];
      setCategories(catArr);
      const farmerArr = Array.isArray(farmerList) ? farmerList : [];
      setFarmers(farmerArr);
      setActions(Array.isArray(actionList) ? actionList : []);

      setProductForm((prev) => ({
        ...prev,
        categoryId: prev.categoryId || (catArr[0]?.id ? String(catArr[0].id) : ''),
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCoreData('');
  }, [loadCoreData]);

  const selectFarmerAndLoadProducts = async (farmer) => {
    setSelectedFarmer(farmer);
    setEditingProductId(null);
    setError('');
    setProductForm((prev) => ({
      ...prev,
      locationVillage: farmer.village || '',
      locationDistrict: farmer.district || '',
    }));
    try {
      const list = await assistantApi.listFarmerProducts(farmer.farmerProfileId);
      setFarmerProducts(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message);
      setFarmerProducts([]);
    }
  };

  const handleRegisterFarmer = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!farmerForm.consentGiven) {
      setError('Farmer consent confirmation is required before registration.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await assistantApi.registerFarmer({
        ...farmerForm,
        fullName: farmerForm.fullName.trim(),
        phone: farmerForm.phone.trim(),
        village: farmerForm.village.trim(),
        taluk: farmerForm.taluk.trim() || null,
        district: farmerForm.district.trim(),
        primaryCrops: farmerForm.primaryCrops.trim() || null,
      });

      setSuccessMsg(
        `Registered ${created.fullName} with recorded consent. You can now add produce listings for them.`
      );
      setFarmerForm({
        fullName: '',
        phone: '',
        village: user?.profile?.assignedVillage || '',
        taluk: '',
        district: user?.profile?.assignedDistrict || '',
        primaryCrops: '',
        hasSmartphone: false,
        consentGiven: false,
      });
      await loadCoreData(farmerSearch);
      await selectFarmerAndLoadProducts(created);
      setActiveTab('farmers');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveAssistedListing = async (e) => {
    e.preventDefault();
    if (!selectedFarmer) return;
    setError('');
    setSuccessMsg('');

    const payload = {
      categoryId: Number(productForm.categoryId),
      nameEn: productForm.nameEn.trim(),
      nameTa: productForm.nameTa.trim() || null,
      variety: productForm.variety.trim() || null,
      quantity: Number(productForm.quantity),
      unit: productForm.unit,
      expectedPricePerUnit: Number(productForm.expectedPricePerUnit),
      locationVillage: productForm.locationVillage.trim() || selectedFarmer.village,
      locationDistrict: productForm.locationDistrict.trim() || selectedFarmer.district,
      availabilityStatus: productForm.availabilityStatus,
    };

    setSubmitting(true);
    try {
      if (editingProductId) {
        await assistantApi.updateListing(editingProductId, payload);
        setSuccessMsg(`Updated listing for ${selectedFarmer.fullName} and logged audit entry.`);
      } else {
        await assistantApi.createListingForFarmer(selectedFarmer.farmerProfileId, payload);
        setSuccessMsg(`Published listing on behalf of ${selectedFarmer.fullName} and logged audit entry.`);
      }
      setEditingProductId(null);
      setProductForm({
        categoryId: categories[0]?.id ? String(categories[0].id) : '',
        nameEn: '',
        nameTa: '',
        variety: '',
        quantity: '',
        unit: 'kg',
        expectedPricePerUnit: '',
        locationVillage: selectedFarmer.village || '',
        locationDistrict: selectedFarmer.district || '',
        availabilityStatus: 'AVAILABLE',
      });
      await selectFarmerAndLoadProducts(selectedFarmer);
      await loadCoreData(farmerSearch);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditProduct = (item) => {
    setEditingProductId(item.id);
    setProductForm({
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
  };

  const handleStatusChange = async (productId, newStatus) => {
    setError('');
    setSuccessMsg('');
    try {
      await assistantApi.updateAvailability(productId, newStatus);
      setSuccessMsg('Updated availability status and recorded assistant audit action.');
      if (selectedFarmer) {
        await selectFarmerAndLoadProducts(selectedFarmer);
      }
      await loadCoreData(farmerSearch);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-800 to-emerald-700 p-6 text-white shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
          <HandHelping className="h-3.5 w-3.5" aria-hidden="true" />
          Module 2 • Village Digital Assistant Portal
        </span>
        <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
          கிராம உதவியாளர் பணிப்பலகை (Village Assistant Dashboard)
        </h1>
        <p className="mt-1 text-sm text-emerald-100">
          {user?.fullName} • Code: <strong>{user?.profile?.assistantCode || 'VA'}</strong> •{' '}
          Assigned: {user?.profile?.assignedVillage}, {user?.profile?.assignedDistrict}
        </p>
      </div>

      {/* Live Metrics */}
      {summary && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: 'Assistant Code', value: summary.metrics?.assistantCode ?? '-' },
            { label: 'Assigned District', value: summary.metrics?.assignedDistrict ?? '-' },
            { label: 'Farmers Registered by Me', value: summary.metrics?.farmersRegisteredByMe ?? 0 },
            { label: 'My Audit Actions', value: summary.metrics?.actionsLoggedByMe ?? 0 },
            { label: 'Total Platform Farmers', value: summary.metrics?.registeredFarmersTotal ?? 0 },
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

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('farmers')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'farmers'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
          }`}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>Assisted Farmers &amp; Listings ({farmers.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('register')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'register'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
          }`}
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>Register Farmer (With Consent)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('audit')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === 'audit'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
          }`}
        >
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          <span>Audit Trail ({actions.length})</span>
        </button>
      </div>

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* TAB 1: Assisted Farmers & Product Management */}
      {activeTab === 'farmers' && (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* Farmer List */}
          <div className="lg:col-span-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadCoreData(farmerSearch);
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="assistant-farmer-search"
                  name="farmerSearch"
                  aria-label="Search registered farmers"
                  type="text"
                  value={farmerSearch}
                  onChange={(e) => setFarmerSearch(e.target.value)}
                  placeholder="Search farmer name, phone, village..."
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Search
              </button>
            </form>

            <div className="mt-4 space-y-3">
              {loading ? (
                <div className="h-32 animate-pulse rounded-2xl bg-slate-100" />
              ) : farmers.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
                  No registered farmers found. Use &ldquo;Register Farmer (With Consent)&rdquo; to
                  onboard a farmer.
                </div>
              ) : (
                farmers.map((f) => {
                  const isSelected = selectedFarmer?.farmerProfileId === f.farmerProfileId;
                  return (
                    <button
                      key={f.farmerProfileId}
                      type="button"
                      onClick={() => selectFarmerAndLoadProducts(f)}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-50/70 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-emerald-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-slate-900">{f.fullName}</p>
                          <p className="text-xs text-slate-600">
                            {f.phone} • {f.village}, {f.district}
                          </p>
                        </div>
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
                          {f.totalListings} listings
                        </span>
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${
                            f.hasSmartphone
                              ? 'bg-sky-50 text-sky-800'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          <Smartphone className="h-3 w-3" aria-hidden="true" />
                          {f.hasSmartphone ? 'Has Smartphone' : 'No Smartphone (Assisted)'}
                        </span>
                        {f.consentGiven && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-800">
                            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                            Consent Verified
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Selected Farmer's Listings & Assisted Add Form */}
          <div className="lg:col-span-7">
            {!selectedFarmer ? (
              <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/30 p-10 text-center">
                <HandHelping className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
                <h2 className="mt-3 text-lg font-bold text-slate-900">
                  Select a Farmer to Manage Listings
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Click any farmer on the left to view, add, or update produce listings on their
                  behalf. Every action is recorded under your assistant ID.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Assisted Add / Edit Form */}
                <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                      <Plus className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                      <span>
                        {editingProductId
                          ? `Edit Listing for ${selectedFarmer.fullName}`
                          : `Add Produce for ${selectedFarmer.fullName}`}
                      </span>
                    </h2>
                    {editingProductId && (
                      <button
                        type="button"
                        onClick={() => setEditingProductId(null)}
                        className="text-xs font-semibold text-slate-600 underline"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {QUICK_CROPS.map((crop) => (
                      <button
                        key={crop.nameEn}
                        type="button"
                        onClick={() =>
                          setProductForm((prev) => ({
                            ...prev,
                            nameEn: crop.nameEn,
                            nameTa: crop.nameTa,
                            variety: crop.variety,
                            unit: crop.unit,
                          }))
                        }
                        className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                      >
                        {crop.nameTa} ({crop.nameEn})
                      </button>
                    ))}
                  </div>

                  <form onSubmit={handleSaveAssistedListing} className="mt-4 space-y-3.5">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="assist-prod-category" className="block text-xs font-semibold text-slate-700">
                          Category
                        </label>
                        <select
                          id="assist-prod-category"
                          name="categoryId"
                          required
                          value={productForm.categoryId}
                          onChange={(e) =>
                            setProductForm({ ...productForm, categoryId: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                        >
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.nameEn} ({cat.nameTa})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="assist-prod-availability" className="block text-xs font-semibold text-slate-700">
                          Availability
                        </label>
                        <select
                          id="assist-prod-availability"
                          name="availabilityStatus"
                          value={productForm.availabilityStatus}
                          onChange={(e) =>
                            setProductForm({ ...productForm, availabilityStatus: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                        >
                          {AVAILABILITY_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="assist-prod-name-en" className="block text-xs font-semibold text-slate-700">
                          Crop Name (English)
                        </label>
                        <input
                          id="assist-prod-name-en"
                          name="nameEn"
                          type="text"
                          required
                          value={productForm.nameEn}
                          onChange={(e) =>
                            setProductForm({ ...productForm, nameEn: e.target.value })
                          }
                          placeholder="Country Tomato"
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="assist-prod-name-ta" className="block text-xs font-semibold text-slate-700">
                          Tamil Name (தமிழ்)
                        </label>
                        <input
                          id="assist-prod-name-ta"
                          name="nameTa"
                          type="text"
                          value={productForm.nameTa}
                          onChange={(e) =>
                            setProductForm({ ...productForm, nameTa: e.target.value })
                          }
                          placeholder="நாட்டுத் தக்காளி"
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label htmlFor="assist-prod-quantity" className="block text-xs font-semibold text-slate-700">
                          Quantity
                        </label>
                        <input
                          id="assist-prod-quantity"
                          name="quantity"
                          type="number"
                          step="0.01"
                          min="0.1"
                          required
                          value={productForm.quantity}
                          onChange={(e) =>
                            setProductForm({ ...productForm, quantity: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="assist-prod-unit" className="block text-xs font-semibold text-slate-700">
                          Unit
                        </label>
                        <select
                          id="assist-prod-unit"
                          name="unit"
                          value={productForm.unit}
                          onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}
                          className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                        >
                          {UNITS.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="assist-prod-price" className="block text-xs font-semibold text-slate-700">
                          Expected Price (₹)
                        </label>
                        <input
                          id="assist-prod-price"
                          name="expectedPricePerUnit"
                          type="number"
                          step="0.01"
                          min="0.5"
                          required
                          value={productForm.expectedPricePerUnit}
                          onChange={(e) =>
                            setProductForm({ ...productForm, expectedPricePerUnit: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                    >
                      {submitting
                        ? 'Saving & Logging Audit...'
                        : editingProductId
                          ? 'Update Assisted Listing'
                          : 'Publish Listing on Behalf of Farmer'}
                    </button>
                  </form>
                </div>

                {/* Farmer's Existing Listings */}
                <div className="space-y-3">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Listings for {selectedFarmer.fullName} ({farmerProducts.length})
                  </h3>
                  {farmerProducts.length === 0 ? (
                    <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
                      This farmer has no listings yet.
                    </p>
                  ) : (
                    farmerProducts.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900">{item.nameEn}</span>
                            {item.nameTa && (
                              <span className="text-xs font-semibold text-emerald-700">
                                ({item.nameTa})
                              </span>
                            )}
                            <StatusBadge status={item.availabilityStatus} />
                          </div>
                          <p className="mt-1 text-xs text-slate-600">
                            {item.quantity} {item.unit} • ₹{Number(item.expectedPricePerUnit).toFixed(2)}{' '}
                            / {item.unit} • Source: {item.listingSource}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            id={`assist-status-${item.id}`}
                            name={`assist-status-${item.id}`}
                            aria-label={`Availability status for ${item.nameEn}`}
                            value={item.availabilityStatus}
                            onChange={(e) => handleStatusChange(item.id, e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium"
                          >
                            {AVAILABILITY_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => handleEditProduct(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <Link
                            to={`/products/${item.id}`}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700"
                          >
                            View
                          </Link>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Register Farmer With Consent */}
      {activeTab === 'register' && (
        <section className="mx-auto mt-6 max-w-2xl rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-extrabold text-slate-900">
            Register Farmer Without Smartphone Requirement
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Assistants can onboard farmers who do not own a smartphone. Explicit farmer consent is
            mandatory and timestamped in MySQL.
          </p>

          <form onSubmit={handleRegisterFarmer} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="assist-reg-name" className="block text-sm font-semibold text-slate-700">
                  Farmer Full Name
                </label>
                <input
                  id="assist-reg-name"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={farmerForm.fullName}
                  onChange={(e) => setFarmerForm({ ...farmerForm, fullName: e.target.value })}
                  placeholder="e.g. Ramasamy P."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="assist-reg-phone" className="block text-sm font-semibold text-slate-700">
                  Phone Number
                </label>
                <input
                  id="assist-reg-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  pattern="[0-9]{10,15}"
                  value={farmerForm.phone}
                  onChange={(e) => setFarmerForm({ ...farmerForm, phone: e.target.value })}
                  placeholder="10-digit mobile"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="assist-reg-village" className="block text-sm font-semibold text-slate-700">
                  Village
                </label>
                <input
                  id="assist-reg-village"
                  name="village"
                  type="text"
                  required
                  value={farmerForm.village}
                  onChange={(e) => setFarmerForm({ ...farmerForm, village: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="assist-reg-taluk" className="block text-sm font-semibold text-slate-700">
                  Taluk <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="assist-reg-taluk"
                  name="taluk"
                  type="text"
                  value={farmerForm.taluk}
                  onChange={(e) => setFarmerForm({ ...farmerForm, taluk: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="assist-reg-district" className="block text-sm font-semibold text-slate-700">
                  District
                </label>
                <input
                  id="assist-reg-district"
                  name="district"
                  type="text"
                  required
                  value={farmerForm.district}
                  onChange={(e) => setFarmerForm({ ...farmerForm, district: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="assist-reg-crops" className="block text-sm font-semibold text-slate-700">
                Primary Crops <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="assist-reg-crops"
                name="primaryCrops"
                type="text"
                value={farmerForm.primaryCrops}
                onChange={(e) => setFarmerForm({ ...farmerForm, primaryCrops: e.target.value })}
                placeholder="e.g. Tomato, Small Onion, Banana"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-700">
              <input
                id="assist-reg-smartphone"
                name="hasSmartphone"
                type="checkbox"
                checked={farmerForm.hasSmartphone}
                onChange={(e) =>
                  setFarmerForm({ ...farmerForm, hasSmartphone: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-emerald-700"
              />
              <span>Farmer owns a smartphone (leave unchecked if offline/feature-phone farmer)</span>
            </label>

            <label className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-sm text-emerald-950">
              <input
                id="assist-reg-consent"
                name="consentGiven"
                type="checkbox"
                required
                checked={farmerForm.consentGiven}
                onChange={(e) =>
                  setFarmerForm({ ...farmerForm, consentGiven: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-emerald-400 text-emerald-700"
              />
              <span>
                <strong>Farmer Consent Confirmation (Required):</strong> I confirm that the farmer
                has given explicit consent to register on FarmLink and allow me to manage produce
                listings on their behalf.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {submitting ? 'Registering Farmer...' : 'Register Farmer With Consent'}
            </button>
          </form>
        </section>
      )}

      {/* TAB 3: Audit Trail */}
      {activeTab === 'audit' && (
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-extrabold text-slate-900">
            Assistant Action Audit Trail (`assistant_actions`)
          </h2>
          {actions.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No assistant actions logged yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="pb-2 pr-4 font-semibold">Action</th>
                    <th className="pb-2 pr-4 font-semibold">Farmer</th>
                    <th className="pb-2 pr-4 font-semibold">Summary</th>
                    <th className="pb-2 font-semibold">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {actions.map((act) => (
                    <tr key={act.id}>
                      <td className="py-2.5 pr-4">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
                          {act.actionType}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 font-medium text-slate-900">{act.farmerName}</td>
                      <td className="py-2.5 pr-4 text-slate-700">{act.actionSummary}</td>
                      <td className="py-2.5 text-xs text-slate-500">
                        {new Date(act.performedAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
