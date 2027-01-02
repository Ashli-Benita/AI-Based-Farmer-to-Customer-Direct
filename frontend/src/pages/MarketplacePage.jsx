import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Filter,
  MapPin,
  Mic,
  MicOff,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sprout,
  UserCheck,
} from 'lucide-react';
import SpeakButton from '../components/SpeakButton';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/authStore';
import { useCart } from '../context/cartStore';
import { VISUAL_CROPS } from '../data/visualCrops';
import { categoryApi, productApi } from '../services/api';
import { createSpeechProvider, speakTamil } from '../services/speechService';

const CATEGORY_EMOJI = {
  Vegetables: '🍅',
  Fruits: '🍌',
  'Grains & Millets': '🌾',
  'Pulses & Legumes': '🥜',
  'Spices & Herbs': '🌶️',
};

function findCropEmoji(nameEn = '') {
  const lower = nameEn.toLowerCase();
  const match = VISUAL_CROPS.find(
    (c) => lower.includes(c.nameEn.toLowerCase()) || lower.includes(c.id)
  );
  return match?.emoji || '🌱';
}

const LISTING_SOURCE_LABELS = {
  FARMER_WEB: 'Farmer Direct',
  TAMIL_VOICE: 'Tamil Voice (ta-IN)',
  VILLAGE_ASSISTANT: 'Village Assistant',
};

/**
 * Live Consumer & Retailer Marketplace connected to Spring Boot `/api/products`.
 */
export default function MarketplacePage() {
  const { user } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const speechProvider = useMemo(() => createSpeechProvider(), []);
  const micSupported = speechProvider.isSupported();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [district, setDistrict] = useState('');
  const [search, setSearch] = useState('');
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    categoryApi
      .list()
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]));
  }, []);

  const loadProducts = async (filters) => {
    setLoading(true);
    setError('');
    try {
      const data = await productApi.listMarketplace(filters);
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts({ categoryId: '', district: '', search: '' });
  }, []);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    loadProducts({
      categoryId: selectedCategory,
      district,
      search,
    });
  };

  const handleReset = () => {
    setSelectedCategory('');
    setDistrict('');
    setSearch('');
    loadProducts({ categoryId: '', district: '', search: '' });
  };

  const handleCategoryTap = (catId, labelTa) => {
    setSelectedCategory(catId);
    if (labelTa) {
      speakTamil(labelTa, { lang: 'ta-IN' });
    }
    loadProducts({ categoryId: catId, district, search });
  };

  const handleVoiceSearch = () => {
    if (listening) {
      speechProvider.stopListening();
      setListening(false);
      return;
    }
    const started = speechProvider.startListening({
      lang: 'ta-IN',
      onResult: (text, isFinal) => {
        setSearch(text);
        if (isFinal) {
          loadProducts({ categoryId: selectedCategory, district, search: text });
        }
      },
      onError: () => setListening(false),
      onEnd: () => setListening(false),
    });
    if (started) setListening(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            Live MySQL Marketplace • Phase 5
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Fresh Farm Produce Marketplace (நேரடி வேளாண் சந்தை)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse real farmer listings saved in MySQL, verify availability, and inspect farm-gate
            prices before ordering.
          </p>
        </div>

        {user?.role === 'FARMER' ? (
          <Link
            to="/farmer/dashboard"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
          >
            <Sprout className="h-4 w-4" aria-hidden="true" />
            <span>Manage My Listings</span>
          </Link>
        ) : !user ? (
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-700 px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
          >
            <span>Farmer? Sign in to List Produce</span>
          </Link>
        ) : null}
      </div>

      {/* 1-Tap Visual Picture Category Strip (Zero Typing) */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => handleCategoryTap('', 'அனைத்து பொருட்கள்')}
          className={`inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-sm font-bold transition ${
            selectedCategory === ''
              ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
              : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300'
          }`}
        >
          <span role="img" aria-hidden="true">🛒</span>
          <span>அனைத்தும் (All)</span>
        </button>
        {categories.map((cat) => {
          const active = String(selectedCategory) === String(cat.id);
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryTap(String(cat.id), cat.nameTa)}
              className={`inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-sm font-bold transition ${
                active
                  ? 'border-emerald-700 bg-emerald-700 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300'
              }`}
            >
              <span role="img" aria-hidden="true">{CATEGORY_EMOJI[cat.nameEn] || '🌱'}</span>
              <span>{cat.nameTa}</span>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={handleFilterSubmit}
        className="mt-4 grid gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 sm:grid-cols-12"
      >
        <div className="relative flex gap-2 sm:col-span-5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              id="market-search"
              name="search"
              aria-label="Search crops in English or Tamil"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search crop in English or தமிழ் (e.g. Tomato, தக்காளி)"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          {micSupported && (
            <button
              type="button"
              onClick={handleVoiceSearch}
              title="Search by speaking in Tamil"
              aria-label="Search by Tamil voice"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
                listening
                  ? 'animate-pulse border-rose-500 bg-rose-600 text-white'
                  : 'border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50'
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
          )}
        </div>

        <div className="sm:col-span-3">
          <select
            id="market-category"
            name="categoryId"
            aria-label="Filter by product category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          >
            <option value="">All Categories (அனைத்தும்)</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nameEn} ({cat.nameTa})
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <input
            id="market-district"
            name="district"
            aria-label="Filter by district"
            type="text"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder="District (e.g. Dindigul)"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div className="flex gap-2 sm:col-span-2">
          <button
            type="submit"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <Filter className="h-4 w-4" aria-hidden="true" />
            <span>Filter</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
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

      {/* Results */}
      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-60 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/30 p-10 text-center">
          <Sprout className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">No Matching Farm Listings Found</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            There are currently no active listings matching your filters in MySQL. Log in as a
            Farmer to publish your first real produce listing.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {(selectedCategory || district || search) && (
              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Clear Filters
              </button>
            )}
            <Link
              to={user?.role === 'FARMER' ? '/farmer/dashboard' : '/login'}
              className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              {user?.role === 'FARMER' ? 'Add Produce Listing' : 'Sign In / Register Farmer'}
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                    {item.categoryNameEn} • {item.categoryNameTa}
                  </span>
                  <StatusBadge status={item.availabilityStatus} />
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-2xl"
                    role="img"
                    aria-hidden="true"
                  >
                    {findCropEmoji(item.nameEn)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-lg font-extrabold text-slate-900">{item.nameEn}</h2>
                    {item.nameTa && (
                      <p className="text-sm font-bold text-emerald-700">{item.nameTa}</p>
                    )}
                  </div>
                  <SpeakButton
                    text={`${item.nameTa || item.nameEn}, ஒரு ${item.unit} விலை ${item.expectedPricePerUnit} ரூபாய், ${item.quantity} ${item.unit} உள்ளது.`}
                    label="கேள்"
                  />
                </div>
                {item.variety && (
                  <p className="mt-1.5 text-xs text-slate-500">Variety: {item.variety}</p>
                )}

                <div className="mt-4 flex items-baseline justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                  <div>
                    <span className="text-xs text-slate-500">Expected Farm Price</span>
                    <p className="text-lg font-extrabold text-emerald-900">
                      ₹{Number(item.expectedPricePerUnit).toFixed(2)}{' '}
                      <span className="text-xs font-medium text-slate-600">/ {item.unit}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-500">Available Qty</span>
                    <p className="text-sm font-bold text-slate-800">
                      {item.quantity} {item.unit}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    <span>
                      {[item.locationVillage, item.locationDistrict].filter(Boolean).join(', ')}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    <span>
                      Farmer: <strong className="text-slate-800">{item.farmerName}</strong> •{' '}
                      {LISTING_SOURCE_LABELS[item.listingSource] || item.listingSource}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex gap-2 border-t border-slate-100 pt-3">
                <Link
                  to={`/products/${item.id}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-50 py-2.5 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-100 sm:text-sm"
                >
                  <span>Details</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {user?.role !== 'FARMER' && user?.role !== 'VILLAGE_ASSISTANT' && (
                  <button
                    type="button"
                    onClick={() => {
                      addItem(item, 5);
                      navigate('/orders');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-800 sm:text-sm"
                  >
                    <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                    <span>Order</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
