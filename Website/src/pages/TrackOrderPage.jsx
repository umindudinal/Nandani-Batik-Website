import React, { useState, useEffect } from 'react';
import {
  Search,
  Package,
  CheckCircle2,
  Clock,
  Truck,
  Sparkles,
  XCircle,
  MessageCircle,
  ArrowLeft,
  Phone,
  MapPin,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { buildOrderWhatsAppMessage } from '../utils/whatsappMessages';

const ORDER_STEPS = [
  { key: 'pending', label: 'Order Placed', desc: 'Waiting for atelier confirmation' },
  { key: 'confirmed', label: 'Confirmed', desc: 'Order verified by Nandani Batik' },
  { key: 'processing', label: 'Preparing', desc: 'Inspecting & packaging your saree' },
  { key: 'shipped', label: 'Dispatched', desc: 'On the way with courier' },
  { key: 'delivered', label: 'Delivered', desc: 'Received by customer' },
];

export default function TrackOrderPage() {
  const { customerProfile, navigateTo, setActivePage } = useCart();

  const initialPrefill = (() => {
    try {
      const search = new URLSearchParams(window.location.search);
      const urlRef = search.get('ref') || '';
      const stored = sessionStorage.getItem('nandani_track_prefill');
      const parsed = stored ? JSON.parse(stored) : null;
      return {
        ref: urlRef || parsed?.ref || '',
        phone: parsed?.phone || customerProfile?.phone || '',
      };
    } catch {
      return { ref: '', phone: customerProfile?.phone || '' };
    }
  })();

  const [orderRef, setOrderRef] = useState(initialPrefill.ref);
  const [phone, setPhone] = useState(initialPrefill.phone);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);

  const performLookup = async (refVal, phoneVal) => {
    const cleanRef = (refVal || '').trim();
    const cleanPhone = (phoneVal || '').trim();

    if (!cleanRef || !cleanPhone) {
      setError('Please enter both your Order Reference (e.g. ORD-20261228-001) and Phone Number.');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const qs = new URLSearchParams({ ref: cleanRef, phone: cleanPhone });
      const res = await fetch(`${apiBase}/orders/track?${qs.toString()}`);
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.error || 'Could not find a matching order. Please verify your details.'
        );
      }

      setTrackedOrder(data.order || null);
    } catch (err) {
      setTrackedOrder(null);
      setError(err.message || 'Unable to track order right now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialPrefill.ref && initialPrefill.phone) {
      performLookup(initialPrefill.ref, initialPrefill.phone);
      try {
        sessionStorage.removeItem('nandani_track_prefill');
      } catch {
        // ignore
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    performLookup(orderRef, phone);
  };

  const handleGoTo = (page) => {
    if (navigateTo) navigateTo(page);
    else if (setActivePage) setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentStepIndex = trackedOrder
    ? ORDER_STEPS.findIndex((s) => s.key === trackedOrder.status)
    : -1;

  const formatDate = (val) => {
    if (!val) return '—';
    try {
      const d = new Date(val);
      if (Number.isNaN(d.getTime())) return '—';
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '—';
    }
  };

  const paymentLabelMap = {
    cod: 'Cash on Delivery (COD)',
    bank: 'Direct Bank Transfer',
  };

  return (
    <div className="bg-brand-cream min-h-screen py-10 lg:py-16 text-stone-900 antialiased">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-stone-200/80 text-xs text-stone-500">
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleGoTo('home')}
              className="hover:text-stone-900 transition-colors cursor-pointer"
            >
              Home
            </button>
            <span>/</span>
            <span className="text-stone-900 font-medium">Track Order</span>
          </div>

          <button
            onClick={() => handleGoTo('shop')}
            className="inline-flex items-center gap-1.5 text-stone-500 hover:text-stone-900 transition-colors text-xs cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Saree Collection</span>
          </button>
        </div>

        {/* Page Heading */}
        <div className="text-center max-w-xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-stone-500 font-medium">
            <Truck className="w-3.5 h-3.5 text-amber-700" />
            <span>No Login Required</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-stone-900">
            Track Your Saree Order
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 font-light">
            Enter your Order Reference code and the contact phone number used during checkout to view live dispatch status.
          </p>
        </div>

        {/* Lookup Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-stone-200/90 shadow-xs p-5 sm:p-7 space-y-4"
        >
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-semibold mb-1.5">
                Order Reference <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Package className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={orderRef}
                  onChange={(e) => setOrderRef(e.target.value.toUpperCase())}
                  placeholder="e.g. ORD-20261228-001"
                  className="w-full bg-stone-50/70 border border-stone-300 rounded-xl pl-10 pr-4 py-2.5 text-stone-900 font-mono focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-semibold mb-1.5">
                Contact Phone Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 077 123 4567"
                  className="w-full bg-stone-50/70 border border-stone-300 rounded-xl pl-10 pr-4 py-2.5 text-stone-900 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-stone-500 inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Verified using both your Order Reference and Phone Number</span>
            </span>

            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-3 rounded-full bg-[#0b1a30] hover:bg-[#152e54] text-white text-xs font-semibold uppercase tracking-widest inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Checking...</span>
                </>
              ) : (
                <>
                  <Search className="w-3.5 h-3.5 text-amber-300" />
                  <span>Track Order</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Tracked Order Result Card */}
        {trackedOrder && (
          <div className="bg-white rounded-2xl border border-stone-200/90 shadow-xs overflow-hidden">
            {/* Header Summary */}
            <div className="p-5 sm:p-7 border-b border-stone-200 bg-stone-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-stone-400 font-semibold">
                  Order Reference
                </div>
                <div className="font-serif text-xl sm:text-2xl text-stone-900 font-medium mt-0.5">
                  {trackedOrder.orderReference}
                </div>
                <p className="text-xs text-stone-500 mt-1">
                  Placed on {formatDate(trackedOrder.createdAt)} · Recipient: {trackedOrder.customerName}
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-center">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                    trackedOrder.status === 'delivered'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : trackedOrder.status === 'cancelled'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {trackedOrder.status}
                </span>
              </div>
            </div>

            {/* Status Progress Stepper */}
            <div className="p-5 sm:p-7 border-b border-stone-200">
              {trackedOrder.status === 'cancelled' ? (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-xs text-rose-800">
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <div>
                    <p className="font-semibold">This order has been cancelled</p>
                    <p className="text-rose-700/90 mt-0.5">
                      Please contact Nandani Batik via WhatsApp if you have any questions or would like to place a new order.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 sm:gap-2">
                  {ORDER_STEPS.map((step, idx) => {
                    const isCompleted = currentStepIndex >= idx;
                    const isCurrent = currentStepIndex === idx;
                    return (
                      <div
                        key={step.key}
                        className={`p-3 rounded-xl border transition-colors ${
                          isCurrent
                            ? 'bg-[#0b1a30]/5 border-[#0b1a30]/40'
                            : isCompleted
                              ? 'bg-emerald-50/50 border-emerald-200'
                              : 'bg-stone-50/60 border-stone-200/70 opacity-65'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                              isCompleted
                                ? 'bg-emerald-600 text-white'
                                : 'bg-stone-200 text-stone-500'
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              <Clock className="w-3.5 h-3.5" />
                            )}
                          </span>
                          <span className="text-xs font-semibold text-stone-900">
                            {step.label}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500 mt-1.5 leading-snug">
                          {step.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Items & Delivery Breakdown */}
            <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="space-y-3">
                <h3 className="font-semibold text-stone-900 uppercase tracking-wider text-[11px]">
                  Sarees Ordered ({trackedOrder.items.length})
                </h3>
                <div className="divide-y divide-stone-100 border rounded-xl px-3.5 bg-stone-50/40">
                  {trackedOrder.items.map((item, idx) => (
                    <div key={idx} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-10 h-12 rounded-lg object-cover border border-stone-200 shrink-0 bg-white"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        )}
                        <div className="min-w-0">
                          <div className="text-stone-800 font-medium truncate">
                            {item.name} <span className="text-stone-400 font-normal">× {item.quantity}</span>
                          </div>
                          {item.id && (
                            <span className="text-[10px] font-mono text-stone-500 uppercase">
                              #{item.id}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="font-serif font-medium text-stone-900 shrink-0">
                        Rs. {(Number(item.price || 0) * Number(item.quantity || 1)).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-stone-900 uppercase tracking-wider text-[11px]">
                  Delivery &amp; Payment Summary
                </h3>
                <div className="rounded-xl border border-stone-200/80 bg-stone-50/40 p-4 space-y-2.5">
                  <div className="flex items-start gap-2 text-stone-700">
                    <MapPin className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
                    <span>
                      {[trackedOrder.city, trackedOrder.district].filter(Boolean).join(', ') || 'Islandwide Delivery'}
                    </span>
                  </div>
                  <div className="flex justify-between text-stone-600 pt-1 border-t border-stone-200/60">
                    <span>Payment Method</span>
                    <span className="font-medium text-stone-800">
                      {paymentLabelMap[trackedOrder.paymentMethod] || trackedOrder.paymentMethod}
                    </span>
                  </div>
                  {trackedOrder.bankSlipUrl && (
                    <div className="flex justify-between items-center text-stone-600">
                      <span>Bank Slip</span>
                      <a
                        href={trackedOrder.bankSlipUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#0b1a30] hover:underline"
                      >
                        View Uploaded Slip
                      </a>
                    </div>
                  )}
                  <div className="flex justify-between text-stone-600">
                    <span>Subtotal</span>
                    <span>Rs. {trackedOrder.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>Islandwide Delivery</span>
                    <span>
                      {Number(trackedOrder.shippingFee || 0) === 0 ? (
                        <span className="font-semibold text-emerald-700">FREE</span>
                      ) : (
                        `Rs. ${trackedOrder.shippingFee.toLocaleString()}`
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between font-serif text-base text-stone-900 pt-2 border-t border-stone-200">
                    <span>Grand Total</span>
                    <span>Rs. {trackedOrder.grandTotal.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer WhatsApp Help */}
            <div className="px-5 sm:px-7 py-4 bg-stone-50 border-t border-stone-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
              <span className="text-stone-500 inline-flex items-center justify-center sm:justify-start gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                Need an update on delivery timing?
              </span>
              <a
                href={`https://wa.me/94713955066?text=${encodeURIComponent(
                  buildOrderWhatsAppMessage({
                    orderReference: trackedOrder.orderReference,
                    customerName: trackedOrder.customerName,
                    phone,
                    district: trackedOrder.district,
                    city: trackedOrder.city,
                    paymentMethod: trackedOrder.paymentMethod,
                    status: trackedOrder.status,
                    items: trackedOrder.items,
                    subtotal: trackedOrder.subtotal,
                    shippingFee: trackedOrder.shippingFee,
                    grandTotal: trackedOrder.grandTotal,
                    mode: 'inquiry',
                  })
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Inquire on WhatsApp</span>
              </a>
            </div>
          </div>
        )}

        {/* Helpful Account Footer Link */}
        <div className="text-center text-xs text-stone-500">
          Have a registered Nandani Batik account?{' '}
          <button
            type="button"
            onClick={() => handleGoTo(customerProfile ? 'profile' : 'login')}
            className="font-semibold text-[#0b1a30] hover:underline cursor-pointer"
          >
            {customerProfile ? 'View all orders in your Profile' : 'Sign in to view full order history'}
          </button>
        </div>
      </div>
    </div>
  );
}
