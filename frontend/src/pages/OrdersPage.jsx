import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  PackageCheck,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Truck,
} from 'lucide-react';
import { useAuth } from '../context/authStore';
import { useCart } from '../context/cartStore';
import { orderApi } from '../services/api';

const ORDER_STATUS_BADGE = {
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  CONFIRMED: 'bg-sky-50 text-sky-800 border-sky-200',
  DISPATCHED: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  DELIVERED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  CANCELLED: 'bg-rose-50 text-rose-800 border-rose-200',
};

/**
 * Order Management & Direct Checkout Page (Phase 11):
 * - Consumers & Retailers can review their cart, place real transactional orders, and track/cancel orders.
 * - Farmers see incoming orders for their produce and advance statuses (Confirm -> Dispatch -> Deliver).
 */
export default function OrdersPage() {
  const { isAuthenticated, user } = useAuth();
  const { items: cartItems, totalAmount, updateQty, removeItem, clearCart } = useCart();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryDistrict, setDeliveryDistrict] = useState('');
  const [notes, setNotes] = useState('');

  const isBuyer = user?.role === 'CONSUMER' || user?.role === 'RETAILER';
  const isFarmer = user?.role === 'FARMER';
  const isAdmin = user?.role === 'ADMIN';

  const loadOrders = useCallback(async () => {
    if (!isAuthenticated || !user) return;
    setLoading(true);
    setError('');
    try {
      let list = [];
      if (isBuyer) list = await orderApi.listMy();
      else if (isFarmer) list = await orderApi.listFarmer();
      else if (isAdmin) list = await orderApi.listAll();
      setOrders(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, isBuyer, isFarmer, isAdmin]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (cartItems.length === 0) {
      setError('Your cart is empty. Add produce from the Marketplace first.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await orderApi.place({
        items: cartItems.map((it) => ({
          productId: it.productId,
          quantity: Number(it.quantity),
        })),
        deliveryAddress: deliveryAddress.trim(),
        deliveryDistrict: deliveryDistrict.trim(),
        notes: notes.trim() || null,
      });

      clearCart();
      setDeliveryAddress('');
      setDeliveryDistrict('');
      setNotes('');
      setSuccessMsg(
        `Order #${created.id} placed successfully (Total: ₹${Number(created.totalAmount).toFixed(2)})! Farmer(s) have been notified.`
      );
      window.dispatchEvent(new Event('farmlink:refresh-notifications'));
      await loadOrders();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (orderId, nextStatus) => {
    setError('');
    setSuccessMsg('');
    try {
      await orderApi.updateStatus(orderId, nextStatus);
      setSuccessMsg(`Order #${orderId} updated to ${nextStatus}.`);
      window.dispatchEvent(new Event('farmlink:refresh-notifications'));
      await loadOrders();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-800 to-emerald-700 p-6 text-white shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
          <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Direct Marketplace Orders &amp; Fulfillment
        </span>
        <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">
          {isFarmer ? 'Incoming Direct Farm Orders' : 'Direct Cart & Order Management'}
        </h1>
        <p className="mt-1 text-sm text-emerald-100">
          {isFarmer
            ? 'Review orders from consumers and retailers, confirm availability, and update dispatch/delivery status.'
            : 'Order fresh farm produce directly from verified farmers with automatic stock updates and notifications.'}
        </p>
      </div>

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

      {/* Cart & Checkout Section (shown to Buyers or Guests) */}
      {(!isAuthenticated || isBuyer) && (
        <section className="mt-8 rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <ShoppingCart className="h-5 w-5 text-emerald-700" aria-hidden="true" />
              <span>Your Produce Cart ({cartItems.length})</span>
            </h2>
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:underline"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Browse More Produce</span>
            </Link>
          </div>

          {cartItems.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              Your cart is empty. Add items from the Marketplace to place a direct farm order.
            </p>
          ) : (
            <div className="mt-5 grid gap-8 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-7">
                {cartItems.map((item) => (
                  <div
                    key={item.productId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {item.nameEn} {item.nameTa ? `(${item.nameTa})` : ''}
                      </p>
                      <p className="text-xs text-slate-500">
                        Farmer: {item.farmerName} ({item.district}) • ₹{item.unitPrice.toFixed(2)} /{' '}
                        {item.unit}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        id={`cart-qty-${item.productId}`}
                        name={`cart-qty-${item.productId}`}
                        aria-label={`Quantity for ${item.nameEn}`}
                        type="number"
                        step="0.5"
                        min="0.5"
                        max={item.maxAvailable}
                        value={item.quantity}
                        onChange={(e) => updateQty(item.productId, e.target.value)}
                        className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                      />
                      <span className="w-24 text-right font-bold text-emerald-900">
                        ₹{(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        aria-label={`Remove ${item.nameEn}`}
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between rounded-xl bg-emerald-50 p-4">
                  <span className="font-bold text-emerald-950">Estimated Cart Total</span>
                  <span className="text-xl font-extrabold text-emerald-950">
                    ₹{totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Checkout Form */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 lg:col-span-5">
                {!isAuthenticated ? (
                  <div className="text-sm text-slate-700">
                    <p className="font-bold text-slate-900">Sign in to Complete Your Order</p>
                    <p className="mt-1 text-xs text-slate-600">
                      Log in or register as a Consumer or Retailer to place direct farm orders.
                    </p>
                    <Link
                      to="/login"
                      className="mt-4 inline-block rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                    >
                      Sign In / Register Buyer
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={handleCheckout} className="space-y-3.5">
                    <h3 className="text-base font-extrabold text-slate-900">Delivery Details</h3>
                    <div>
                      <label htmlFor="order-address" className="block text-xs font-semibold text-slate-700">
                        Delivery Address
                      </label>
                      <textarea
                        id="order-address"
                        name="deliveryAddress"
                        rows={2}
                        required
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Door no, Street, Area"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="order-district" className="block text-xs font-semibold text-slate-700">
                        Delivery District
                      </label>
                      <input
                        id="order-district"
                        name="deliveryDistrict"
                        type="text"
                        required
                        value={deliveryDistrict}
                        onChange={(e) => setDeliveryDistrict(e.target.value)}
                        placeholder="e.g. Madurai"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="order-notes" className="block text-xs font-semibold text-slate-700">
                        Notes <span className="font-normal text-slate-400">(optional)</span>
                      </label>
                      <input
                        id="order-notes"
                        name="notes"
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Preferred pickup/delivery window"
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                    >
                      {submitting ? 'Placing Order...' : `Place Direct Order (₹${totalAmount.toFixed(2)})`}
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Orders List */}
      {isAuthenticated && (
        <section className="mt-8">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <Truck className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <span>
              {isFarmer
                ? `Incoming Farm Orders (${orders.length})`
                : isAdmin
                  ? `All Platform Orders (${orders.length})`
                  : `My Order History (${orders.length})`}
            </span>
          </h2>

          {loading ? (
            <div className="mt-4 h-40 animate-pulse rounded-2xl bg-slate-100" />
          ) : orders.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
              No orders recorded yet.
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-extrabold text-slate-900">
                          Order #{order.id}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            ORDER_STATUS_BADGE[order.orderStatus] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {order.orderStatus}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          {order.buyerType}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        Buyer: <strong>{order.buyerName}</strong> ({order.buyerPhone}) • Deliver
                        to: {order.deliveryAddress}, {order.deliveryDistrict}
                      </p>
                      <p className="text-xs text-slate-400">
                        Placed: {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-slate-500">Order Total</p>
                      <p className="text-xl font-extrabold text-emerald-900">
                        ₹{Number(order.totalAmount).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* Line Items */}
                  <div className="mt-4 divide-y divide-slate-100 rounded-xl bg-slate-50 px-4 py-2 text-xs sm:text-sm">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex flex-wrap justify-between gap-2 py-2">
                        <span className="font-semibold text-slate-800">
                          {item.productNameEn} ({item.quantity} {item.unit} × ₹
                          {Number(item.unitPrice).toFixed(2)}) — Farmer: {item.farmerName}
                        </span>
                        <span className="font-bold text-slate-900">
                          ₹{Number(item.subtotal).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Lifecycle Action Buttons */}
                  {order.orderStatus !== 'DELIVERED' && order.orderStatus !== 'CANCELLED' && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {(isFarmer || isAdmin) && order.orderStatus === 'PENDING' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(order.id, 'CONFIRMED')}
                          className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                        >
                          Confirm Order
                        </button>
                      )}
                      {(isFarmer || isAdmin) && order.orderStatus === 'CONFIRMED' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(order.id, 'DISPATCHED')}
                          className="rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800"
                        >
                          Mark Dispatched
                        </button>
                      )}
                      {(isFarmer || isAdmin) && order.orderStatus === 'DISPATCHED' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(order.id, 'DELIVERED')}
                          className="rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
                        >
                          Mark Delivered
                        </button>
                      )}
                      {(isFarmer || isAdmin || (isBuyer && order.orderStatus === 'PENDING')) && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(order.id, 'CANCELLED')}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                        >
                          Cancel Order (Restore Stock)
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
