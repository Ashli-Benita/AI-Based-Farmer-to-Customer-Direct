import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  BrainCircuit,
  Calendar,
  MapPin,
  Phone,
  ShoppingCart,
  Sprout,
  User,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/authStore';
import { useCart } from '../context/cartStore';
import { productApi } from '../services/api';

/**
 * Displays complete details of a single farm listing fetched from `/api/products/:id`.
 */
export default function ProductDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [orderQty, setOrderQty] = useState('5');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    productApi
      .getById(id)
      .then((data) => {
        if (active) setProduct(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error || 'Product listing not found.'}</span>
        </div>
        <Link
          to="/marketplace"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Marketplace</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/marketplace"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to Marketplace</span>
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-12">
        {/* Main Produce Info */}
        <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm lg:col-span-7 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              {product.categoryNameEn} • {product.categoryNameTa}
            </span>
            <StatusBadge status={product.availabilityStatus} />
          </div>

          <h1 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {product.nameEn}
          </h1>
          {product.nameTa && (
            <p className="mt-1 text-lg font-semibold text-emerald-700">{product.nameTa}</p>
          )}
          {product.variety && (
            <p className="mt-1 text-sm text-slate-600">Variety: {product.variety}</p>
          )}

          <div className="mt-6 grid gap-4 rounded-2xl bg-emerald-50/70 p-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                Farmer Expected Price
              </p>
              <p className="mt-1 text-3xl font-extrabold text-emerald-950">
                ₹{Number(product.expectedPricePerUnit).toFixed(2)}{' '}
                <span className="text-sm font-semibold text-emerald-800">/ {product.unit}</span>
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                Available Quantity
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {product.quantity} {product.unit}
              </p>
            </div>
          </div>

          <dl className="mt-6 space-y-3 text-sm text-slate-700">
            <div className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <dt className="font-semibold">Farm Location:</dt>
              <dd>
                {[product.locationVillage, product.locationDistrict].filter(Boolean).join(', ')}
              </dd>
            </div>
            <div className="flex items-center gap-2.5">
              <Sprout className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <dt className="font-semibold">Listing Source:</dt>
              <dd>{product.listingSource}</dd>
            </div>
            <div className="flex items-center gap-2.5">
              <Calendar className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <dt className="font-semibold">Last Updated:</dt>
              <dd>{new Date(product.updatedAt).toLocaleString()}</dd>
            </div>
          </dl>
        </div>

        {/* Farmer & Next Step Actions */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">Farmer Contact Details</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-700">
              <div className="flex items-center gap-2.5">
                <User className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>{product.farmerName}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span className="font-semibold text-slate-900">{product.farmerPhone}</span>
              </div>
              {product.createdByAssistantName && (
                <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                  Listed with assistance from Village Assistant:{' '}
                  <strong>{product.createdByAssistantName}</strong>
                </p>
              )}
            </div>

            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-slate-700">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-950">
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                <span>Direct Farm Order</span>
              </div>
              {user?.role === 'FARMER' || user?.role === 'VILLAGE_ASSISTANT' ? (
                <p className="mt-1.5 text-xs text-slate-600">
                  Switch to a Consumer or Retailer account to place direct marketplace orders.
                </p>
              ) : (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <label htmlFor="detail-order-qty" className="text-xs font-semibold text-slate-700">
                    Qty ({product.unit}):
                  </label>
                  <input
                    id="detail-order-qty"
                    name="orderQty"
                    type="number"
                    step="0.5"
                    min="0.5"
                    max={Number(product.quantity)}
                    value={orderQty}
                    onChange={(e) => setOrderQty(e.target.value)}
                    className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    disabled={
                      product.availabilityStatus !== 'AVAILABLE' &&
                      product.availabilityStatus !== 'LOW_STOCK'
                    }
                    onClick={() => {
                      addItem(product, Number(orderQty) || 1);
                      navigate('/orders');
                    }}
                    className="flex-1 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 sm:text-sm"
                  >
                    Add to Cart &amp; Checkout
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">Price Intelligence Links</h2>
            <div className="mt-3 space-y-2.5">
              <Link
                to="/price-recommendation"
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-800 hover:border-emerald-300 hover:bg-emerald-50/50"
              >
                <BrainCircuit className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>AI Market Price Benchmark</span>
              </Link>
              <Link
                to="/transparency"
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-800 hover:border-emerald-300 hover:bg-emerald-50/50"
              >
                <BarChart3 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>Supply Chain Price Transparency</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
