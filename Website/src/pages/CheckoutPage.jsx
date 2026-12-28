import React, { useState } from 'react';
import {
  ShoppingCart,
  ArrowLeft,
  Truck,
  ShieldCheck,
  CheckCircle,
  Copy,
  MessageCircle,
  Building,
  CreditCard,
  Lock,
  Phone,
  Check,
  Package,
  Sparkles,
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  AlertCircle,
  Search,
  Upload,
  FileText,
  X,
  ExternalLink,
  Loader2,
  ChevronDown,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { buildOrderWhatsAppMessage } from '../utils/whatsappMessages';

export default function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    shippingFee,
    cartGrandTotal,
    clearCart,
    navigateTo,
    setActivePage,
    customerProfile,
    saveCustomerProfile,
  } = useCart();

  const [formData, setFormData] = useState({
    fullName: customerProfile?.fullName || '',
    phone: customerProfile?.phone || '',
    whatsapp: customerProfile?.whatsapp || customerProfile?.phone || '',
    email: customerProfile?.email || '',
    address: customerProfile?.address || '',
    district: customerProfile?.district || 'Colombo',
    city: customerProfile?.city || '',
    notes: customerProfile?.notes || '',
    paymentMethod: 'cod', // 'cod' | 'bank' | 'card'
  });

  // Keep in sync with logged-in customer profile
  React.useEffect(() => {
    if (customerProfile) {
      setFormData((prev) => ({
        ...prev,
        fullName: customerProfile.fullName || prev.fullName,
        phone: customerProfile.phone || prev.phone,
        whatsapp: customerProfile.whatsapp || customerProfile.phone || prev.whatsapp,
        email: customerProfile.email || prev.email,
        address: customerProfile.address || prev.address,
        district: customerProfile.district || prev.district,
        city: customerProfile.city || prev.city,
        notes: customerProfile.notes || prev.notes,
      }));
    }
  }, [customerProfile]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [copied, setCopied] = useState(false);
  const [createAccount, setCreateAccount] = useState(false);
  const [accountPassword, setAccountPassword] = useState('');
  const [showAccountPassword, setShowAccountPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [bankSlipUrl, setBankSlipUrl] = useState('');
  const [bankSlipName, setBankSlipName] = useState('');
  const [isUploadingSlip, setIsUploadingSlip] = useState(false);
  const [slipError, setSlipError] = useState('');
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  const effectiveShippingFee = formData.paymentMethod === 'bank' ? 0 : shippingFee;
  const effectiveGrandTotal = cartSubtotal + effectiveShippingFee;

  const districts = [
    'Colombo',
    'Gampaha',
    'Kalutara',
    'Kandy',
    'Matale',
    'Nuwara Eliya',
    'Galle',
    'Matara',
    'Hambantota',
    'Jaffna',
    'Kilinochchi',
    'Mannar',
    'Vavuniya',
    'Mullaitivu',
    'Batticaloa',
    'Ampara',
    'Trincomalee',
    'Kurunegala',
    'Puttalam',
    'Anuradhapura',
    'Polonnaruwa',
    'Badulla',
    'Monaragala',
    'Ratnapura',
    'Kegalle',
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'paymentMethod' && value !== 'bank') {
      setSlipError('');
    }
  };

  const handleBankSlipUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSlipError('');
    setFormError('');

    if (file.size > 10 * 1024 * 1024) {
      setSlipError('Bank slip file size must be under 10 MB.');
      return;
    }

    setIsUploadingSlip(true);
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const payload = new FormData();
      payload.append('folder', 'bank-slips');
      payload.append('image', file);

      const res = await fetch(`${apiBase}/upload`, {
        method: 'POST',
        body: payload,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.url) {
        throw new Error(data?.error || 'Failed to upload bank slip. Please try again.');
      }

      setBankSlipUrl(data.url);
      setBankSlipName(file.name);
    } catch (err) {
      setSlipError(err.message || 'Could not upload bank slip. Please try again.');
    } finally {
      setIsUploadingSlip(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setFormError('');
    setSlipError('');

    if (formData.paymentMethod === 'bank') {
      if (isUploadingSlip) {
        setFormError('Please wait for your bank transfer slip upload to complete.');
        return;
      }
      if (!bankSlipUrl) {
        setSlipError('Please upload your bank transfer deposit slip / receipt before completing the order.');
        setFormError('Bank transfer slip is required when paying by Direct Bank Transfer.');
        return;
      }
    }

    if (!customerProfile && createAccount && accountPassword.length < 6) {
      setFormError('Please enter a password of at least 6 characters to create your account.');
      return;
    }

    setIsSubmitting(true);
    const cleanEmail = (formData.email || '').trim().toLowerCase();
    const shouldCreatePassword = !customerProfile && createAccount && accountPassword.length >= 6;

    const createLocalFallbackReference = () => {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Colombo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).formatToParts(new Date());
      const y = parts.find((p) => p.type === 'year')?.value || '2026';
      const m = parts.find((p) => p.type === 'month')?.value || '01';
      const d = parts.find((p) => p.type === 'day')?.value || '01';
      return `ORD-${y}${m}${d}-001`;
    };

    const orderPayload = {
      customerName: formData.fullName,
      phone: formData.phone,
      whatsapp: formData.whatsapp || formData.phone,
      email: cleanEmail,
      address: formData.address,
      district: formData.district,
      city: formData.city,
      notes: formData.notes,
      paymentMethod: formData.paymentMethod,
      paymentStatus: 'pending',
      bankSlipUrl: formData.paymentMethod === 'bank' ? bankSlipUrl : null,
      items: cart.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      })),
      subtotal: cartSubtotal,
      shippingFee: effectiveShippingFee,
      grandTotal: effectiveGrandTotal,
    };

    let resolvedOrderReference = null;

    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

      // 1. Sync / Save Customer in Supabase & local profile
      try {
        const custRes = await fetch(`${apiBase}/customers`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: customerProfile?.id,
            fullName: formData.fullName,
            phone: formData.phone,
            whatsapp: formData.whatsapp || formData.phone,
            email: cleanEmail,
            password: shouldCreatePassword ? accountPassword : undefined,
            address: formData.address,
            district: formData.district,
            city: formData.city,
            notes: formData.notes,
          }),
        });
        const custData = await custRes.json();
        if (custData && custData.customer && typeof saveCustomerProfile === 'function') {
          saveCustomerProfile(custData.customer);
        }
      } catch (custErr) {
        console.warn('Customer auto-register error:', custErr);
        if (typeof saveCustomerProfile === 'function') {
          saveCustomerProfile({
            fullName: formData.fullName,
            phone: formData.phone,
            whatsapp: formData.whatsapp || formData.phone,
            email: cleanEmail,
            address: formData.address,
            district: formData.district,
            city: formData.city,
            notes: formData.notes,
          });
        }
      }

      // 2. Submit Order (Backend assigns sequential ORD-YYYYMMDD-001 reference)
      const orderRes = await fetch(`${apiBase}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });
      if (orderRes.ok) {
        const savedOrder = await orderRes.json().catch(() => null);
        if (savedOrder?.orderReference) {
          resolvedOrderReference = savedOrder.orderReference;
        }
      }
    } catch (err) {
      console.warn('Backend order sync offline, continuing with local confirmation:', err);
    }

    setConfirmedOrder({
      ...orderPayload,
      orderReference: resolvedOrderReference || createLocalFallbackReference(),
      accountCreated: shouldCreatePassword,
      date: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    });

    clearCart();
    setIsSubmitting(false);
    setOrderConfirmed(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopy = () => {
    if (!confirmedOrder) return;
    navigator.clipboard.writeText(confirmedOrder.orderReference);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBackToShop = () => {
    if (navigateTo) {
      navigateTo('shop');
    } else if (setActivePage) {
      setActivePage('shop');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const paymentLabels = {
    cod: 'Cash on Delivery (COD)',
    bank: 'Direct Bank Transfer',
  };

  const whatsappReceiptText = confirmedOrder
    ? encodeURIComponent(
        buildOrderWhatsAppMessage({
          orderReference: confirmedOrder.orderReference,
          customerName: confirmedOrder.customerName,
          phone: confirmedOrder.phone,
          address: confirmedOrder.address,
          district: confirmedOrder.district,
          city: confirmedOrder.city,
          paymentMethod: confirmedOrder.paymentMethod,
          bankSlipUrl: confirmedOrder.bankSlipUrl,
          items: confirmedOrder.items,
          subtotal: confirmedOrder.subtotal,
          shippingFee: confirmedOrder.shippingFee,
          grandTotal: confirmedOrder.grandTotal,
          notes: confirmedOrder.notes,
          mode: 'confirmation',
        })
      )
    : '';

  // ORDER CONFIRMED VIEW (Prestigious Atelier Certificate)
  if (orderConfirmed && confirmedOrder) {
    return (
      <div className="bg-brand-cream min-h-screen py-12 lg:py-20 text-stone-900 antialiased selection:bg-[#0b1a30] selection:text-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="bg-white border border-stone-200/90 rounded-2xl p-6 sm:p-12 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-8 text-center">
            {/* Atelier Crest Seal */}
            <div className="w-16 h-16 rounded-full border-2 border-stone-300 mx-auto overflow-hidden shadow-xs">
              <img
                src="/nandani-logo.jpg"
                alt="Nandani Batik Seal"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Header Titles */}
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] text-amber-800 font-semibold bg-amber-50/90 px-3.5 py-1 rounded-full border border-amber-200/60">
                <Check className="w-3 h-3 stroke-[2.5]" />
                <span>Order Registered & Confirmed</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-normal text-stone-900">
                Thank You for Your Order
              </h1>
              <p className="text-xs text-stone-600 font-light max-w-md mx-auto pt-1 leading-relaxed">
                We have registered your order. Our atelier team will begin carefully preparing and steaming your handcrafted saree parcel for islandwide doorstep delivery.
              </p>
            </div>

            {/* Order Reference Box */}
            <div className="p-3.5 sm:p-4 bg-stone-50 border border-stone-200 rounded-xl flex flex-wrap items-center justify-between gap-2.5 max-w-sm mx-auto">
              <div className="text-left min-w-0">
                <span className="text-[10px] uppercase tracking-wider text-stone-400 block font-medium">
                  Atelier Order Reference
                </span>
                <span className="font-mono text-sm sm:text-base font-bold text-stone-900 break-all">
                  {confirmedOrder.orderReference}
                </span>
              </div>
              <button
                onClick={handleCopy}
                className="px-3 py-1.5 border border-stone-300 hover:border-stone-800 bg-white text-stone-700 hover:text-stone-900 rounded-full text-xs uppercase tracking-wider font-medium flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                title="Copy reference code"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {/* Summary Breakdown */}
            <div className="border-t border-stone-100 pt-6 text-left space-y-4 text-xs">
              <span className="text-[10px] uppercase tracking-[0.2em] text-stone-400 font-semibold block">
                Delivery & Dispatch Details
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-stone-600 bg-stone-50/70 p-4 rounded-xl border border-stone-200/80">
                <div>
                  <span className="text-stone-400 block text-[10px] uppercase tracking-wider">Recipient</span>
                  <strong className="text-stone-900 font-medium break-words">{confirmedOrder.customerName}</strong>
                </div>
                <div>
                  <span className="text-stone-400 block text-[10px] uppercase tracking-wider">Phone</span>
                  <strong className="text-stone-900 font-medium">{confirmedOrder.phone}</strong>
                </div>
                <div className="sm:col-span-2 pt-2 border-t border-stone-200/60">
                  <span className="text-stone-400 block text-[10px] uppercase tracking-wider">Delivery Address</span>
                  <span className="text-stone-800 break-words">
                    {confirmedOrder.address}, {confirmedOrder.city}, {confirmedOrder.district}
                  </span>
                </div>
                <div className="pt-2 border-t border-stone-200/60">
                  <span className="text-stone-400 block text-[10px] uppercase tracking-wider">Payment Method</span>
                  <span className="font-medium text-stone-900">
                    {paymentLabels[confirmedOrder.paymentMethod] || confirmedOrder.paymentMethod}
                  </span>
                </div>
                <div className="pt-2 border-t border-stone-200/60">
                  <span className="text-stone-400 block text-[10px] uppercase tracking-wider">Grand Total</span>
                  <strong className="text-stone-900 text-sm font-serif">
                    Rs. {confirmedOrder.grandTotal.toLocaleString()}
                  </strong>
                </div>
                {confirmedOrder.bankSlipUrl && (
                  <div className="sm:col-span-2 pt-2 border-t border-stone-200/60 flex items-center justify-between gap-2">
                    <span className="text-stone-500">Bank Transfer Slip Uploaded</span>
                    <a
                      href={confirmedOrder.bankSlipUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#0b1a30] font-semibold hover:underline"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>View Receipt</span>
                    </a>
                  </div>
                )}
              </div>

              {/* Items List */}
              <div className="space-y-2 pt-2">
                <span className="text-[10px] uppercase tracking-wider text-stone-400 font-semibold block">
                  Enclosed Saree Items ({confirmedOrder.items.length})
                </span>
                <div className="divide-y divide-stone-100">
                  {confirmedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between py-2 text-xs">
                      <span className="text-stone-800">
                        {item.name} <span className="text-stone-400">× {item.quantity}</span>
                      </span>
                      <span className="font-medium text-stone-900 font-serif">
                        Rs. {(item.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions: WhatsApp Dispatch, Track Order & Back to Catalog */}
            <div className="space-y-3 pt-4 border-t border-stone-100">
              {confirmedOrder.accountCreated && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Your customer account has been created. You can sign in anytime using your{' '}
                    <strong>{confirmedOrder.email || confirmedOrder.phone}</strong>.
                  </span>
                </div>
              )}

              <a
                href={`https://wa.me/94713955066?text=${whatsappReceiptText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#0b1a30] hover:bg-stone-800 text-white py-3.5 px-6 rounded-full text-xs uppercase tracking-widest font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Confirm Dispatch on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  try {
                    sessionStorage.setItem(
                      'nandani_track_prefill',
                      JSON.stringify({
                        ref: confirmedOrder.orderReference,
                        phone: confirmedOrder.phone,
                      })
                    );
                  } catch {
                    // ignore
                  }
                  if (navigateTo) navigateTo('track-order');
                  else if (setActivePage) setActivePage('track-order');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full border border-[#0b1a30]/30 bg-stone-50 hover:bg-stone-100 text-[#0b1a30] py-3 rounded-full text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Track Order Status</span>
              </button>

              <button
                onClick={handleBackToShop}
                className="w-full border border-stone-300 hover:border-stone-900 text-stone-800 py-3 rounded-full text-xs uppercase tracking-widest font-medium transition-colors cursor-pointer"
              >
                Continue Browsing Catalog
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // EMPTY CART STATE
  if (cart.length === 0) {
    return (
      <div className="bg-brand-cream min-h-[70vh] flex flex-col items-center justify-center p-8 text-center text-stone-900 antialiased">
        <div className="w-14 h-14 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center mb-4">
          <ShoppingCart className="w-6 h-6 stroke-[1.5]" />
        </div>
        <h2 className="font-serif text-2xl text-stone-900 font-normal">
          Your Shopping Cart is Empty
        </h2>
        <p className="text-xs text-stone-500 mt-2 max-w-sm font-light leading-relaxed">
          Please explore our atelier catalog to select your favorite handcrafted batik saree before proceeding to checkout.
        </p>
        <button
          onClick={handleBackToShop}
          className="mt-6 px-7 py-3 bg-[#0b1a30] hover:bg-stone-800 text-white rounded-full text-xs uppercase tracking-widest font-medium transition-colors flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Explore Saree Collection</span>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-brand-cream min-h-screen py-10 lg:py-16 text-stone-900 antialiased selection:bg-[#0b1a30] selection:text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 sm:mb-8 border-b border-stone-200/80 text-xs text-stone-500">
          <div className="flex items-center gap-2">
            <button
              onClick={() => (navigateTo ? navigateTo('home') : setActivePage('home'))}
              className="hover:text-stone-900 transition-colors cursor-pointer"
            >
              Home
            </button>
            <span>/</span>
            <button
              onClick={() => (navigateTo ? navigateTo('shop') : setActivePage('shop'))}
              className="hover:text-stone-900 transition-colors cursor-pointer"
            >
              Collection
            </button>
            <span>/</span>
            <span className="text-stone-900 font-medium">Checkout</span>
          </div>

          <button
            onClick={handleBackToShop}
            className="flex items-center gap-1.5 text-stone-500 hover:text-stone-900 transition-colors uppercase tracking-wider text-[11px] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Continue Shopping</span>
          </button>
        </div>

        {/* Editorial Page Title */}
        <div className="mb-6 sm:mb-10 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-stone-500 font-medium mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600 inline-block" />
            <span>Nandani Atelier Checkout</span>
            <span>•</span>
            <span>Islandwide Delivery</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-stone-900">
            Delivery & Payment Details
          </h1>
          <p className="font-serif italic text-xs sm:text-sm text-amber-900/80 mt-1">
            Enter your details for doorstep delivery of your Nandani Batik saree
          </p>
        </div>

        {/* Mobile Collapsible Order Summary Bar */}
        <div className="lg:hidden mb-6 bg-white border border-stone-200/90 rounded-2xl overflow-hidden shadow-2xs">
          <button
            type="button"
            onClick={() => setMobileSummaryOpen((prev) => !prev)}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer bg-stone-50/70"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-stone-800">
              <ShoppingCart className="w-4 h-4 text-[#0b1a30]" />
              <span>
                {mobileSummaryOpen ? 'Hide' : 'Show'} Order Summary ({cart.length}{' '}
                {cart.length === 1 ? 'piece' : 'pieces'})
              </span>
              <ChevronDown
                className={`w-4 h-4 text-stone-500 transition-transform duration-200 ${
                  mobileSummaryOpen ? 'rotate-180' : ''
                }`}
              />
            </div>
            <span className="font-serif text-base font-semibold text-stone-900 shrink-0">
              Rs. {effectiveGrandTotal.toLocaleString()}
            </span>
          </button>

          {mobileSummaryOpen && (
            <div className="p-4 border-t border-stone-200/80 space-y-3 animate-fadeIn">
              <div className="space-y-3 divide-y divide-stone-100 max-h-64 overflow-y-auto">
                {cart.map((item) => (
                  <div key={item.id} className="flex gap-3 items-center pt-2.5 first:pt-0">
                    <div className="w-12 h-14 rounded-lg bg-stone-100 shrink-0 border border-stone-200 overflow-hidden">
                      <img
                        src={item.image && item.image.trim() ? item.image.trim() : '/sarees/saree 1.1.png'}
                        alt={item.name}
                        className="w-full h-full object-cover object-center"
                        onError={(e) => {
                          e.target.src = '/sarees/saree 1.1.png';
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-xs text-stone-900 truncate">{item.name}</p>
                      <p className="text-[11px] text-stone-400">Qty: {item.quantity}</p>
                    </div>
                    <span className="font-serif text-xs font-medium text-stone-900 shrink-0">
                      Rs. {(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-stone-200 pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span>Rs. {cartSubtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Islandwide Shipping</span>
                  <span>
                    {effectiveShippingFee === 0 ? (
                      <span className="font-semibold text-emerald-700">FREE</span>
                    ) : (
                      `Rs. ${effectiveShippingFee.toLocaleString()}`
                    )}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Main 2-Column Checkout Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Form Details (7 cols) */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
            {/* Section I: Customer Contact & Delivery Address */}
            <div className="bg-white p-4 sm:p-8 border border-stone-200/90 rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-5 sm:space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                <div>
                  <h2 className="font-serif text-base sm:text-lg font-normal text-stone-900">
                    I. Recipient & Delivery Address
                  </h2>
                </div>
                <span className="text-[10px] uppercase tracking-widest text-stone-400 font-medium">
                  Islandwide Dispatch
                </span>
              </div>

              <div className="space-y-4 text-xs">
                {formError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Customer Account Pre-fill Banner */}
                {customerProfile ? (
                  <div className="p-3.5 bg-amber-50/90 border border-amber-200/90 rounded-xl flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-amber-200 text-amber-900 font-bold flex items-center justify-center text-xs shrink-0">
                        {customerProfile.fullName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <span className="font-semibold text-stone-900 block">
                          Welcome back, {customerProfile.fullName}!
                        </span>
                        <span className="text-[11px] text-stone-600">
                          Your saved delivery details have been pre-filled automatically.
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => (navigateTo ? navigateTo('login') : setActivePage('login'))}
                      className="text-xs font-semibold text-[#0b1a30] hover:underline shrink-0 cursor-pointer"
                    >
                      Edit Details
                    </button>
                  </div>
                ) : (
                  <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs text-stone-700">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Already have a registered customer account?</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => (navigateTo ? navigateTo('login') : setActivePage('login'))}
                      className="text-xs font-semibold bg-white border border-stone-300 hover:border-stone-800 text-stone-900 px-3.5 py-1.5 rounded-full transition-colors shrink-0 cursor-pointer"
                    >
                      Log In to Auto-Fill
                    </button>
                  </div>
                )}

                {/* Full Name */}
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium mb-1.5">
                    Full Recipient Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="Enter recipient's full name"
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-stone-800 focus:outline-none"
                  />
                </div>

                {/* Phone & WhatsApp */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium mb-1.5">
                      Phone Number (Call) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="e.g. 077 123 4567"
                      className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-stone-800 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium mb-1.5">
                      WhatsApp Number (Optional)
                    </label>
                    <input
                      type="tel"
                      name="whatsapp"
                      value={formData.whatsapp}
                      onChange={handleInputChange}
                      placeholder="e.g. 077 123 4567"
                      className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-stone-800 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Email Address (Optional) */}
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium mb-1.5">
                    Email Address (Optional)
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="name@email.com (for order updates or login)"
                      className="w-full bg-white border border-stone-300 rounded-xl pl-10 pr-3.5 py-2.5 text-stone-800 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Street Address */}
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium mb-1.5">
                    Delivery Street Address <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="address"
                    required
                    rows="2"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="House / Apartment number, Street name, Nearest landmark..."
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-stone-800 focus:outline-none resize-none"
                  />
                </div>

                {/* District & City */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium mb-1.5">
                      District <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="district"
                      value={formData.district}
                      onChange={handleInputChange}
                      className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-stone-800 focus:outline-none cursor-pointer"
                    >
                      {districts.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium mb-1.5">
                      City / Postal Area <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="city"
                      required
                      value={formData.city}
                      onChange={handleInputChange}
                      placeholder="e.g. Medirigiriya, Maharagama"
                      className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-stone-800 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Special Instructions */}
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium mb-1.5">
                    Special Courier Notes (Optional)
                  </label>
                  <input
                    type="text"
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="e.g. Call before arrival, deliver after 2 PM"
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-stone-800 focus:outline-none"
                  />
                </div>

                {/* Optional Account Creation for Guest Shoppers */}
                {!customerProfile && (
                  <div className="p-4 rounded-xl bg-stone-50/90 border border-stone-200 space-y-3">
                    <label className="flex items-start gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={createAccount}
                        onChange={(e) => {
                          setCreateAccount(e.target.checked);
                          if (!e.target.checked) {
                            setAccountPassword('');
                            setFormError('');
                          }
                        }}
                        className="mt-0.5 rounded border-stone-300 text-[#0b1a30] focus:ring-[#0b1a30]"
                      />
                      <div>
                        <span className="font-semibold text-stone-900 block">
                          Save details &amp; create a password for future orders (Optional)
                        </span>
                        <span className="text-[11px] text-stone-500">
                          No need to create an account if you prefer guest checkout — you can still track orders anytime using your Order Reference &amp; Phone Number.
                        </span>
                      </div>
                    </label>

                    {createAccount && (
                      <div className="pt-1 space-y-1.5">
                        <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium">
                          Account Password (min 6 characters) <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type={showAccountPassword ? 'text' : 'password'}
                            required={createAccount}
                            minLength={6}
                            value={accountPassword}
                            onChange={(e) => setAccountPassword(e.target.value)}
                            placeholder="Create a password to sign in later"
                            className="w-full bg-white border border-stone-300 rounded-xl pl-10 pr-10 py-2.5 text-stone-800 focus:outline-none font-mono"
                          />
                          <button
                            type="button"
                            onClick={() => setShowAccountPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-1 cursor-pointer"
                            aria-label={showAccountPassword ? 'Hide password' : 'Show password'}
                          >
                            {showAccountPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                        <p className="text-[11px] text-stone-500">
                          You can sign in later using your Email (if entered) or Phone Number.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Section II: Payment Method */}
            <div className="bg-white p-4 sm:p-8 border border-stone-200/90 rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-4 sm:space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                <div>
                  <h2 className="font-serif text-base sm:text-lg font-normal text-stone-900">
                    II. Atelier Payment Method
                  </h2>
                </div>
                <span className="text-[10px] uppercase tracking-widest text-stone-400 font-medium">
                  Secure Checkout
                </span>
              </div>

              <div className="space-y-3 text-xs">
                {/* Option 1: COD */}
                <label
                  className={`flex items-start gap-3 p-4 border rounded-xl transition-all cursor-pointer ${formData.paymentMethod === 'cod'
                    ? 'border-stone-900 bg-stone-50/80 shadow-xs'
                    : 'border-stone-200 hover:border-stone-300 bg-white'
                    }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={formData.paymentMethod === 'cod'}
                    onChange={handleInputChange}
                    className="mt-1 text-[#0b1a30] focus:ring-0 cursor-pointer"
                  />
                  <div className="flex-1">
                    <strong className="font-medium text-stone-900 text-xs uppercase tracking-wider block">
                      Cash on Delivery (COD)
                    </strong>
                    <p className="text-stone-500 mt-1 leading-relaxed font-light">
                      Pay in cash directly to the courier when your handcrafted saree is safely delivered to your doorstep anywhere in Sri Lanka.
                    </p>
                  </div>
                </label>

                {/* Option 2: Bank Transfer */}
                <div
                  className={`p-4 border rounded-xl transition-all ${formData.paymentMethod === 'bank'
                    ? 'border-stone-900 bg-stone-50/80 shadow-xs'
                    : 'border-stone-200 hover:border-stone-300 bg-white'
                    }`}
                >
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="bank"
                      checked={formData.paymentMethod === 'bank'}
                      onChange={handleInputChange}
                      className="mt-1 text-[#0b1a30] focus:ring-0 cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="font-medium text-stone-900 text-xs uppercase tracking-wider block">
                          Direct Bank Transfer / Online Banking
                        </strong>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-semibold uppercase tracking-wider">
                          Free Delivery
                        </span>
                      </div>
                      <p className="text-stone-500 mt-1 leading-relaxed font-light">
                        Transfer directly to our People&apos;s Bank atelier account, upload your deposit slip below, and enjoy free islandwide delivery.
                      </p>
                    </div>
                  </label>

                  {formData.paymentMethod === 'bank' && (
                    <div className="mt-3.5 pl-0 sm:pl-6 space-y-3">
                      <div className="p-3 bg-white border border-stone-200 rounded-xl text-[11px] text-stone-700 space-y-1">
                        <p>
                          <strong>Bank:</strong> People&apos;s Bank
                        </p>
                        <p>
                          <strong>Account Name:</strong> W D Nandani Padma Kumari
                        </p>
                        <p>
                          <strong>Account Number:</strong> 231200840047991
                        </p>
                        <p>
                          <strong>Branch:</strong> Medirigiriya
                        </p>
                      </div>

                      {/* Bank Slip Upload Box */}
                      <div className="p-3.5 bg-white border border-dashed border-stone-300 rounded-xl space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] uppercase tracking-wider font-semibold text-stone-700">
                            Upload Bank Slip / Receipt <span className="text-red-500">*</span>
                          </span>
                          <span className="text-[10px] text-stone-400">JPG, PNG or PDF (Max 10MB)</span>
                        </div>

                        {slipError && (
                          <p className="text-[11px] text-rose-600 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{slipError}</span>
                          </p>
                        )}

                        {!bankSlipUrl ? (
                          <label className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-700 font-medium cursor-pointer transition-colors">
                            {isUploadingSlip ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin text-[#0b1a30]" />
                                <span>Uploading bank slip...</span>
                              </>
                            ) : (
                              <>
                                <Upload className="w-4 h-4 text-[#0b1a30]" />
                                <span>Choose Slip Photo or PDF</span>
                              </>
                            )}
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              disabled={isUploadingSlip}
                              onChange={handleBankSlipUpload}
                              className="hidden"
                            />
                          </label>
                        ) : (
                          <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                            <div className="flex items-center gap-2.5 min-w-0">
                              {/\.pdf($|\?)/i.test(bankSlipUrl) || /\.pdf$/i.test(bankSlipName) ? (
                                <div className="w-10 h-10 rounded-lg bg-white border border-emerald-200 flex items-center justify-center text-rose-600 shrink-0">
                                  <FileText className="w-5 h-5" />
                                </div>
                              ) : (
                                <img
                                  src={bankSlipUrl}
                                  alt="Bank Slip Preview"
                                  className="w-10 h-10 rounded-lg object-cover border border-emerald-200 bg-white shrink-0"
                                />
                              )}
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-emerald-900 truncate">
                                  {bankSlipName || 'Bank slip uploaded'}
                                </p>
                                <a
                                  href={bankSlipUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] text-emerald-700 hover:underline"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span>Preview uploaded slip</span>
                                </a>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setBankSlipUrl('');
                                setBankSlipName('');
                              }}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-white transition-colors shrink-0 cursor-pointer"
                              title="Remove uploaded slip"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#0b1a30] hover:bg-stone-800 text-white py-4 px-6 rounded-full text-xs uppercase tracking-widest font-medium flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              <Lock className="w-3.5 h-3.5 text-amber-300" />
              <span>
                {isSubmitting
                  ? 'Confirming Order...'
                  : `Complete Order • Rs. ${effectiveGrandTotal.toLocaleString()}`}
              </span>
            </button>

            {/* Reassurance Footer */}
            <div className="text-center text-[11px] text-stone-400 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 pt-1">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-stone-600" />
                {effectiveShippingFee === 0
                  ? 'Free Islandwide Delivery'
                  : 'Islandwide Delivery (Rs. 350)'}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-stone-600" />
                Authentic Ceylon Wax Batik Guarantee
              </span>
            </div>
          </form>

          {/* Right Column: Order Summary (5 cols, Sticky) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div className="bg-white border border-stone-200/90 rounded-2xl p-4 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-5 sm:space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                <h3 className="font-serif text-base font-normal text-stone-900">
                  Atelier Order Manifest
                </h3>
                <span className="text-xs text-stone-500 font-light">
                  {cart.length} {cart.length === 1 ? 'piece' : 'pieces'}
                </span>
              </div>

              {/* Items List */}
              <div className="space-y-4 max-h-96 overflow-y-auto pr-1 divide-y divide-stone-100">
                {cart.map((item) => (
                  <div key={item.id} className="flex gap-3.5 items-start pt-3">
                    <div className="w-16 h-20 rounded-xl bg-stone-100 shrink-0 border border-stone-200 overflow-hidden">
                      <img
                        src={item.image && item.image.trim() ? item.image.trim() : '/sarees/saree 1.1.png'}
                        alt={item.name}
                        className="w-full h-full object-cover object-center"
                        onError={(e) => {
                          e.target.src = '/sarees/saree 1.1.png';
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-serif text-xs font-normal text-stone-900 truncate">
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-stone-400 mt-1">
                        Qty: <strong className="text-stone-700 font-medium">{item.quantity}</strong>
                      </p>
                      <p className="text-xs font-medium text-stone-900 mt-1 font-serif">
                        Rs. {(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pricing Breakdown */}
              <div className="border-t border-stone-200 pt-4 space-y-2 text-xs">
                <div className="flex justify-between text-stone-600">
                  <span>Cart Subtotal</span>
                  <span className="font-medium text-stone-900 font-serif">
                    Rs. {cartSubtotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Islandwide Shipping</span>
                  <span className="font-medium text-stone-900 font-serif">
                    {effectiveShippingFee === 0 ? (
                      <>
                        {shippingFee > 0 && (
                          <span className="line-through text-stone-400 mr-1.5 text-[11px]">
                            Rs. {shippingFee.toLocaleString()}
                          </span>
                        )}
                        <span className="font-sans text-xs font-semibold text-emerald-700">FREE</span>
                      </>
                    ) : (
                      `Rs. ${effectiveShippingFee.toLocaleString()}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-base font-serif font-normal text-stone-900 pt-3 border-t border-stone-200">
                  <span>Grand Total</span>
                  <span className="text-lg font-medium">
                    Rs. {effectiveGrandTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Delivery Footnote */}
              <div className="pt-3 border-t border-stone-100 text-[11px] text-stone-400 font-light space-y-1">
                <p>• Western Province: 1 to 2 business days</p>
                <p>• Outstation Delivery: 2 to 4 business days</p>
                <p>• Signature protective packaging included</p>
              </div>
            </div>

            {/* Concierge Assistance Card */}
            <div className="bg-white border border-stone-200/90 rounded-2xl p-5 text-xs text-stone-600 space-y-2">
              <div className="flex items-center gap-2 text-stone-800 font-medium">
                <Phone className="w-3.5 h-3.5 text-stone-700" />
                <span>Need assistance with your order?</span>
              </div>
              <p className="text-[11px] text-stone-500 leading-relaxed font-light">
                Our atelier styling team is available via WhatsApp to guide you on color matching, blouse stitching, or order status.
              </p>
              <a
                href="https://wa.me/94713955066?text=Hello%20Nandani%20Batik,%20I%20have%20a%20question%20about%20checkout"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-stone-900 hover:text-amber-800 font-medium pt-1 uppercase tracking-wider text-[11px] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>Chat with WhatsApp Concierge</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
