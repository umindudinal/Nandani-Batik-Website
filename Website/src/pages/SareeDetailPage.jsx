import React, { useState, useEffect } from 'react';
import {
  Heart,
  ShoppingCart,
  MessageCircle,
  Truck,
  ShieldCheck,
  ChevronDown,
  ArrowLeft,
  Share2,
  Sparkles,
  Maximize2,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { isHandloomSaree } from '../data/categories';
import SareeCard from '../components/sarees/SareeCard';
import SoldOutOverlay from '../components/common/SoldOutOverlay';
import { buildSareeWhatsAppMessage } from '../utils/whatsappMessages';

export default function SareeDetailPage() {
  const {
    sarees,
    cart,
    selectedSaree,
    setActivePage,
    setSelectedCategory,
    addToCart,
    maxItemQuantity = 3,
    toggleWishlist,
    isInWishlist,
    showToast,
  } = useCart();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [copiedShare, setCopiedShare] = useState(false);
  const [openAccordion, setOpenAccordion] = useState('details');
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);

  // Active saree
  const saree = selectedSaree || sarees[0];
  const inCartQty = cart.find((item) => item.id === saree?.id)?.quantity || 0;

  // Reset active image and quantity when saree changes
  useEffect(() => {
    if (saree?.id) {
      setActiveImageIndex(0);
      setQuantity(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [saree?.id]);

  if (!saree) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center bg-brand-cream">
        <h2 className="font-serif text-2xl text-stone-800">Saree Not Found</h2>
        <p className="text-sm text-stone-500 mt-2">Please select a saree from our atelier collection.</p>
        <button
          onClick={() => setActivePage('shop')}
          className="mt-6 px-6 py-3 bg-[#0b1a30] text-white rounded-full text-xs uppercase tracking-widest font-medium hover:bg-stone-800 transition-colors"
        >
          View All Sarees
        </button>
      </div>
    );
  }

  const inWishlist = isInWishlist(saree.id);

  // Gallery images (keep up to the 2 primary photos: Cover & Hover/Angle)
  const primaryImage = typeof saree.image === 'string' ? saree.image.trim() : '';
  const secondaryImage = typeof saree.hoverImage === 'string' ? saree.hoverImage.trim() : '';
  const galleryImages = [
    primaryImage,
    ...(secondaryImage && secondaryImage !== primaryImage ? [secondaryImage] : []),
  ]
    .filter(Boolean)
    .slice(0, 2);

  const currentImage =
    (galleryImages[activeImageIndex] && galleryImages[activeImageIndex].trim()) ||
    (saree.image && saree.image.trim()) ||
    '/sarees/saree 1.1.png';

  const fabricSource = saree.fabricType || saree.categoryLabel || saree.category || '';
  const isHandloom = isHandloomSaree(saree);
  const displayFabric = isHandloom
    ? saree.fabric || 'Pure Handloom Cotton'
    : fabricSource.toLowerCase().includes('super')
      ? 'Super Voile Cotton'
      : fabricSource.toLowerCase().includes('normal')
        ? 'Normal Voile Cotton'
        : saree.fabric || saree.fabricType || '100% Cotton Voile';

  const whatsappMessage = encodeURIComponent(
    buildSareeWhatsAppMessage({ saree, displayFabric, quantity })
  );

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedShare(true);
    showToast('Saree link copied to clipboard');
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const toggleAccordion = (name) => {
    setOpenAccordion(openAccordion === name ? null : name);
  };

  // Related sarees (keep Handloom recommendations within Handloom, and Batik within Batik)
  const sameCollection = sarees.filter(
    (s) => s.id !== saree.id && isHandloomSaree(s) === isHandloom
  );
  const sameCategorySarees = sameCollection.filter((s) => s.category === saree.category);
  const otherCategorySarees = sameCollection.filter((s) => s.category !== saree.category);
  const relatedSarees = [...sameCategorySarees, ...otherCategorySarees].slice(0, 4);

  const normalizedTags = Array.isArray(saree.tags)
    ? saree.tags
    : typeof saree.tags === 'string'
      ? saree.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

  return (
    <div className="bg-brand-cream text-stone-900 min-h-screen pb-24 lg:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 lg:py-12">
        {/* Editorial Breadcrumb Navigation */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 pb-4 sm:pb-6 mb-5 sm:mb-8 border-b border-stone-200/70 text-[11px] sm:text-xs tracking-wider uppercase text-stone-500">
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <button
              onClick={() => setActivePage('home')}
              className="hover:text-stone-900 transition-colors"
            >
              Home
            </button>
            <span className="text-stone-300">/</span>
            <button
              onClick={() => {
                if (setSelectedCategory) setSelectedCategory(isHandloom ? 'handloom' : 'all');
                setActivePage(isHandloom ? 'handloom' : 'shop');
              }}
              className="hover:text-stone-900 transition-colors"
            >
              {isHandloom ? 'Handloom' : 'Batik Sarees'}
            </button>
            <span className="text-stone-300">/</span>
            {!isHandloom && (
              <>
                <button
                  onClick={() => {
                    if (setSelectedCategory) setSelectedCategory(saree.category);
                    setActivePage('shop');
                  }}
                  className="hover:text-stone-900 transition-colors hidden sm:inline"
                >
                  {saree.categoryLabel || saree.category}
                </button>
                <span className="text-stone-300 hidden sm:inline">/</span>
              </>
            )}
            <span className="text-stone-900 font-semibold normal-case truncate max-w-48 sm:max-w-55">
              {saree.name}
            </span>
          </div>

          <button
            onClick={() => {
              setActivePage(isHandloom ? 'handloom' : 'shop');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 text-xs text-stone-600 hover:text-stone-900 transition-colors tracking-normal normal-case font-medium self-start sm:self-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {isHandloom ? 'Handloom Sarees' : 'Batik Sarees'}</span>
          </button>
        </div>

        {/* Main Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-16 items-start">
          {/* Left Column: Photography Gallery */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4 lg:sticky lg:top-24">
            {/* Thumbnail Strip */}
            {galleryImages.length > 1 && (
              <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible shrink-0 pb-2 sm:pb-0">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-18 h-24 sm:w-20 sm:h-28 rounded-xl overflow-hidden bg-stone-100 transition-all duration-200 shrink-0 ${
                      activeImageIndex === idx
                        ? 'ring-2 ring-stone-900 opacity-100'
                        : 'opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img && img.trim() ? img.trim() : '/sarees/saree 1.1.png'}
                      alt={`View ${idx + 1}`}
                      className="w-full h-full object-cover object-center"
                      onError={(e) => {
                        e.target.src = '/sarees/saree 1.1.png';
                      }}
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Main Showcase Image */}
            <div
              onTouchStart={(e) => {
                if (galleryImages.length > 1) setTouchStartX(e.touches[0].clientX);
              }}
              onTouchEnd={(e) => {
                if (touchStartX === null || galleryImages.length <= 1) return;
                const deltaX = touchStartX - e.changedTouches[0].clientX;
                if (Math.abs(deltaX) > 40) {
                  setActiveImageIndex((prev) =>
                    deltaX > 0
                      ? (prev + 1) % galleryImages.length
                      : (prev - 1 + galleryImages.length) % galleryImages.length
                  );
                }
                setTouchStartX(null);
              }}
              className="relative aspect-3/4 w-full rounded-2xl overflow-hidden bg-[#f4f2ee] shadow-xs border border-stone-200/70 group"
            >
              <img
                src={currentImage}
                alt={saree.name}
                onClick={() => setIsZoomOpen(true)}
                className={`w-full h-full object-cover object-center transition-all duration-700 ease-out cursor-zoom-in ${
                  !saree.inStock ? 'grayscale-25' : ''
                }`}
                onError={(e) => {
                  e.target.src = '/sarees/saree 1.1.png';
                }}
              />

              {/* Diagonal Sold Out Banner */}
              {!saree.inStock && <SoldOutOverlay size="detail" />}

              {/* Minimal Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-20">
                {saree.inStock && saree.isNew && (
                  <span className="bg-[#0b1a30] text-amber-200 text-[10px] font-medium tracking-widest uppercase px-2.5 py-1 rounded-full">
                    New Arrival
                  </span>
                )}
                {saree.inStock && saree.isBestseller && (
                  <span className="bg-brand-gold text-white text-[10px] font-medium tracking-widest uppercase px-2.5 py-1 rounded-full">
                    Bestseller
                  </span>
                )}
                {saree.discountPercent > 0 && (
                  <span className="bg-stone-900 text-white text-[10px] font-medium tracking-widest uppercase px-2.5 py-1 rounded-full">
                    -{saree.discountPercent}%
                  </span>
                )}
              </div>

              {/* Floating Action Icons */}
              <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
                <button
                  onClick={() => setIsZoomOpen(true)}
                  className="w-9 h-9 rounded-full bg-white/90 hover:bg-white text-stone-700 hover:text-stone-900 flex items-center justify-center shadow-xs transition-all cursor-pointer"
                  title="Zoom Image"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
                <button
                  onClick={handleShare}
                  className="w-9 h-9 rounded-full bg-white/90 hover:bg-white text-stone-700 hover:text-stone-900 flex items-center justify-center shadow-xs transition-all cursor-pointer"
                  title={copiedShare ? 'Copied!' : 'Share Link'}
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => toggleWishlist(saree)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center shadow-xs transition-all cursor-pointer ${
                    inWishlist
                      ? 'bg-rose-600 text-white'
                      : 'bg-white/90 hover:bg-white text-stone-700 hover:text-rose-600'
                  }`}
                  title={inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
                >
                  <Heart className={`w-4 h-4 ${inWishlist ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Saree Details & Ordering */}
          <div className="lg:col-span-5 space-y-6">
            {/* Header info */}
            <div>
              <div className="text-[11px] uppercase tracking-widest text-stone-400 font-medium mb-2">
                {saree.fabricType || saree.categoryLabel || saree.category} • Handcrafted Sri Lankan Batik
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl text-stone-900 font-normal tracking-tight leading-snug">
                {saree.name}
              </h1>
              {saree.sinhalaName && (
                <p className="text-sm sm:text-base text-stone-500 mt-1.5 font-normal">
                  {saree.sinhalaName}
                </p>
              )}
            </div>

            {/* Price Presentation */}
            <div className="pb-4 border-b border-stone-200">
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-2xl sm:text-3xl text-stone-900 font-medium">
                  Rs. {saree.price.toLocaleString()}
                </span>
                {saree.originalPrice && saree.originalPrice > saree.price && (
                  <span className="text-base text-stone-400 line-through">
                    Rs. {saree.originalPrice.toLocaleString()}
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500 mt-1.5">
                Price inclusive of all taxes. Islandwide doorstep delivery (Rs. 350).
              </p>
            </div>

            {/* Natural Garment Description */}
            {saree.description && (
              <p className="text-sm text-stone-600 leading-relaxed font-light">
                {saree.description}
              </p>
            )}

            {/* Key Garment Highlights */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 py-4 border-y border-stone-200/80 text-xs">
              <div>
                <span className="text-stone-400 uppercase tracking-wider text-[10px] block mb-0.5">
                  Fabric Type
                </span>
                <span className="font-medium text-stone-800">
                  {saree.fabricType || saree.categoryLabel || saree.fabric}
                </span>
              </div>
              {saree.designType && (
                <div>
                  <span className="text-stone-400 uppercase tracking-wider text-[10px] block mb-0.5">
                    Design Motif
                  </span>
                  <span className="font-medium text-stone-800">{saree.designType}</span>
                </div>
              )}
              {saree.colourType && (
                <div>
                  <span className="text-stone-400 uppercase tracking-wider text-[10px] block mb-0.5">
                    Colour Palette
                  </span>
                  <span className="font-medium text-stone-800">{saree.colourType}</span>
                </div>
              )}
              <div>
                <span className="text-stone-400 uppercase tracking-wider text-[10px] block mb-0.5">
                  Main Colour
                </span>
                <div className="flex items-center gap-1.5 font-medium text-stone-800">
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-stone-300 shrink-0"
                    style={{ backgroundColor: saree.colorHex || '#0b1a30' }}
                  />
                  <span>{saree.mainColour || saree.primaryColor || 'Artisan Dye'}</span>
                </div>
              </div>
              <div>
                <span className="text-stone-400 uppercase tracking-wider text-[10px] block mb-0.5">
                  Blouse Piece
                </span>
                <span className="font-medium text-stone-800">
                  {saree.blousePiece || 'Plain Colour Blouse Piece (crafted in matching saree colours)'}
                </span>
              </div>
              <div>
                <span className="text-stone-400 uppercase tracking-wider text-[10px] block mb-0.5">
                  Total Length
                </span>
                <span className="font-medium text-stone-800">
                  {saree.length || '7 Yards (includes 1 yard blouse piece)'}
                </span>
              </div>
            </div>

            {/* Quantity & Purchase Action Buttons */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <span className="text-xs uppercase tracking-wider text-stone-500">Quantity</span>
                <div className="flex items-center border border-stone-300 rounded-xl overflow-hidden bg-white">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className={`w-9 h-9 flex items-center justify-center transition-colors ${
                      quantity <= 1
                        ? 'text-stone-300 cursor-not-allowed'
                        : 'text-stone-600 hover:text-stone-900 cursor-pointer'
                    }`}
                  >
                    -
                  </button>
                  <span className="w-10 text-center text-xs font-semibold text-stone-800">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(maxItemQuantity, quantity + 1))}
                    disabled={quantity >= maxItemQuantity}
                    className={`w-9 h-9 flex items-center justify-center transition-colors ${
                      quantity >= maxItemQuantity
                        ? 'text-stone-300 bg-stone-50 cursor-not-allowed'
                        : 'text-stone-600 hover:text-stone-900 cursor-pointer'
                    }`}
                    title={quantity >= maxItemQuantity ? `Maximum ${maxItemQuantity} per saree` : 'Increase quantity'}
                  >
                    +
                  </button>
                </div>
                <span className="text-[11px] text-stone-400">
                  Max {maxItemQuantity} per saree{inCartQty > 0 ? ` (${inCartQty} in cart)` : ''}
                </span>
              </div>

              {/* Main Buttons */}
              <div className="space-y-2.5">
                <button
                  onClick={() => addToCart(saree, quantity)}
                  disabled={!saree.inStock}
                  className={`w-full py-4 px-6 rounded-full text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2.5 transition-all duration-200 ${
                    saree.inStock
                      ? 'bg-[#0b1a30] hover:bg-[#152e54] text-white cursor-pointer'
                      : 'bg-stone-200 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  <ShoppingCart className={`w-4 h-4 ${saree.inStock ? 'text-amber-300' : 'text-stone-400'}`} />
                  <span>{saree.inStock ? 'Add to Shopping Cart' : 'Currently Sold Out'}</span>
                </button>

                <a
                  href={`https://wa.me/94713955066?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full border border-stone-800 hover:bg-stone-900 hover:text-white text-stone-800 py-3.5 px-6 rounded-full text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2.5 transition-all duration-200"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>Inquire / Order via WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Product Code, Category & Tags Meta */}
            <div className="pt-2 space-y-1.5 text-xs text-stone-500 border-t border-stone-200/80">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span>
                  <strong className="font-medium text-stone-700">SKU:</strong>{' '}
                  <span className="font-mono uppercase">{saree.id}</span>
                </span>
                <span>
                  <strong className="font-medium text-stone-700">Category:</strong>{' '}
                  {saree.fabricType || saree.categoryLabel || saree.category}
                </span>
              </div>
              <div>
                <strong className="font-medium text-stone-700">Occasion:</strong> Office wear, festive, cultural ceremonies &amp; casual outings
              </div>
              {normalizedTags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <strong className="font-medium text-stone-700 mr-1">Tags:</strong>
                  {normalizedTags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-full bg-stone-100 border border-stone-200/80 text-[10px] text-stone-600"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Refined Luxury Accordions */}
            <div className="border-t border-stone-200 pt-2 space-y-0 text-xs">
              {/* Garment Details & Specifications Table */}
              <div className="border-b border-stone-200">
                <button
                  onClick={() => toggleAccordion('details')}
                  className="w-full py-4 flex items-center justify-between text-left font-medium text-stone-900 uppercase tracking-wider text-xs cursor-pointer"
                >
                  <span>Saree &amp; Craftsmanship Details</span>
                  <ChevronDown
                    className={`w-4 h-4 text-stone-400 transition-transform duration-200 ${
                      openAccordion === 'details' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'details' && (
                  <div className="pb-4 text-stone-600 space-y-3 font-light leading-relaxed">
                    <div className="rounded-xl border border-stone-200/80 bg-white/70 divide-y overflow-hidden text-xs">
                      <div className="grid grid-cols-3 px-3.5 py-2.5 gap-2">
                        <span className="font-medium text-stone-700">Fabric</span>
                        <span className="col-span-2 text-stone-600">{displayFabric}</span>
                      </div>
                      <div className="grid grid-cols-3 px-3.5 py-2.5 gap-2">
                        <span className="font-medium text-stone-700">Length</span>
                        <span className="col-span-2 text-stone-600">
                          {saree.length || '7 Yards (includes coordinated unstitched 1 yard blouse piece)'}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 px-3.5 py-2.5 gap-2">
                        <span className="font-medium text-stone-700">Blouse Piece</span>
                        <span className="col-span-2 text-stone-600">
                          {saree.blousePiece || 'Plain Colour Blouse Piece (crafted in matching saree colours)'}
                          {saree.blousePiece && !/matching/i.test(saree.blousePiece) && (
                            <span className="block text-[11px] text-stone-500 mt-0.5">
                              Crafted in colours matching the saree.
                            </span>
                          )}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 px-3.5 py-2.5 gap-2">
                        <span className="font-medium text-stone-700">Craft Type</span>
                        <span className="col-span-2 text-stone-600">
                          {isHandloom
                            ? 'Handwoven on traditional Sri Lankan wooden looms'
                            : 'Handcrafted wax-resist Sri Lankan batik'}
                        </span>
                      </div>
                      {saree.craftTime && (
                        <div className="grid grid-cols-3 px-3.5 py-2.5 gap-2">
                          <span className="font-medium text-stone-700">Crafting Time</span>
                          <span className="col-span-2 text-stone-600">{saree.craftTime}</span>
                        </div>
                      )}
                      <div className="grid grid-cols-3 px-3.5 py-2.5 gap-2">
                        <span className="font-medium text-stone-700">Origin</span>
                        <span className="col-span-2 text-stone-600">
                          Nandani Batik, Medirigiriya, Sri Lanka
                        </span>
                      </div>
                    </div>

                    <p className="text-stone-400 text-[11px]">
                      {isHandloom
                        ? '* Subtle weave irregularities are natural hallmarks of authentic Sri Lankan handloom textiles crafted on manual looms.'
                        : '* As each saree is individually waxed and dyed by hand, slight organic variations in wax crackle lines and shade tones are natural hallmarks of genuine batik artistry.'}
                    </p>
                  </div>
                )}
              </div>

              {/* Delivery & Payment */}
              <div className="border-b border-stone-200">
                <button
                  onClick={() => toggleAccordion('shipping')}
                  className="w-full py-4 flex items-center justify-between text-left font-medium text-stone-900 uppercase tracking-wider text-xs cursor-pointer"
                >
                  <span>Delivery &amp; Payment Methods</span>
                  <ChevronDown
                    className={`w-4 h-4 text-stone-400 transition-transform duration-200 ${
                      openAccordion === 'shipping' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'shipping' && (
                  <div className="pb-4 text-stone-600 space-y-2 font-light leading-relaxed">
                    <p>
                      • <strong className="font-medium text-stone-800">Islandwide Doorstep Delivery:</strong> 1 to 3 business days within Sri Lanka (Rs. 350 flat rate).
                    </p>
                    <p>
                      • <strong className="font-medium text-stone-800">Payment Options:</strong> Cash on Delivery (COD) and Direct Bank Transfer.
                    </p>
                    <p>
                      • <strong className="font-medium text-stone-800">Packaging:</strong> Carefully wrapped in protective signature packaging suitable for gifting.
                    </p>
                  </div>
                )}
              </div>

              {/* Care Guide */}
              <div className="border-b border-stone-200">
                <button
                  onClick={() => toggleAccordion('care')}
                  className="w-full py-4 flex items-center justify-between text-left font-medium text-stone-900 uppercase tracking-wider text-xs cursor-pointer"
                >
                  <span>Wash &amp; Care Instructions</span>
                  <ChevronDown
                    className={`w-4 h-4 text-stone-400 transition-transform duration-200 ${
                      openAccordion === 'care' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'care' && (
                  <div className="pb-4 text-stone-600 space-y-2 font-light leading-relaxed">
                    <p className="font-medium text-stone-700">
                      {saree.washCare ||
                        'Gentle cold water hand wash separately with mild detergent; dry in shade.'}
                    </p>
                    <ul className="list-disc pl-4 space-y-1 text-stone-600">
                      <li>Actual shades may vary slightly from screen colors due to lighting.</li>
                      <li>Wash new batik separately on the first wash to check for natural dye release.</li>
                      <li>Avoid long soaking (no more than 5–15 minutes); never wring or twist.</li>
                      <li>Dry flat or hung in cool shade away from direct harsh sunlight.</li>
                      <li>Avoid bleach, harsh chemicals, and tumble dryers.</li>
                      <li>Iron on the reverse side at low-medium heat using a clean cloth barrier.</li>
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Reassurance Bar */}
            <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-between gap-x-4 gap-y-2 text-[11px] text-stone-500">
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-stone-700" />
                Islandwide COD
              </span>
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-stone-700" />
                100% Handcrafted Batik
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-stone-700" />
                Authentic Guarantee
              </span>
            </div>
          </div>
        </div>

        {/* Brand Heritage Note (Refined, authentic quote instead of generic tutorial) */}
        <div className="my-20 py-12 border-y border-stone-200 text-center max-w-3xl mx-auto">
          <p className="font-serif italic text-lg sm:text-xl text-stone-700 leading-relaxed">
            "Each Nandani Batik saree is individually handcrafted by skilled Sri Lankan women artisans using centuries-old wax-resist techniques. No two creations are ever identical, giving you a truly unique piece of wearable island art."
          </p>
          <span className="block mt-4 text-[11px] tracking-widest uppercase font-semibold text-stone-400">
            Nandani Batik Atelier • Heritage Craftsmanship
          </span>
        </div>

        {/* Related Sarees Recommendations */}
        {relatedSarees.length > 0 && (
          <div className="mb-12">
            <div className="flex items-end justify-between mb-8 pb-4 border-b border-stone-200">
              <div>
                <span className="text-[11px] uppercase tracking-widest text-stone-400 font-medium">
                  Curated Collection
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-normal text-stone-900 mt-1">
                  You May Also Like
                </h2>
              </div>
              <button
                onClick={() => {
                  if (setSelectedCategory) setSelectedCategory(saree.category);
                  setActivePage('shop');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-xs uppercase tracking-wider text-stone-900 hover:text-stone-600 font-medium transition-colors"
              >
                View Collection →
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
              {relatedSarees.map((relSaree) => (
                <SareeCard key={relSaree.id} saree={relSaree} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Sticky Bottom Purchase Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-white/95 backdrop-blur-md border-t border-stone-200 px-3.5 pt-2.5 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="max-w-lg mx-auto flex items-center gap-2.5">
          <div className="min-w-0 pr-1">
            <span className="text-[10px] uppercase tracking-wider text-stone-400 block leading-none">
              Price
            </span>
            <span className="font-serif text-base font-bold text-stone-900 whitespace-nowrap">
              Rs. {Number(saree.price).toLocaleString()}
            </span>
          </div>

          <a
            href={`https://wa.me/94713955066?text=${whatsappMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-11 h-11 rounded-full bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white flex items-center justify-center shrink-0 shadow-xs transition-all"
            aria-label="Order via WhatsApp"
            title="Order via WhatsApp"
          >
            <MessageCircle className="w-5 h-5" />
          </a>

          <button
            onClick={() => addToCart(saree, quantity)}
            disabled={!saree.inStock}
            className={`flex-1 h-11 px-4 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
              saree.inStock
                ? 'bg-[#0b1a30] hover:bg-[#152e54] active:scale-[0.99] text-white cursor-pointer'
                : 'bg-stone-200 text-stone-500 cursor-not-allowed'
            }`}
          >
            <ShoppingCart className={`w-4 h-4 shrink-0 ${saree.inStock ? 'text-amber-300' : 'text-stone-400'}`} />
            <span className="truncate">{saree.inStock ? 'Add to Cart' : 'Sold Out'}</span>
          </button>
        </div>
      </div>

      {/* Fullscreen Image Zoom Lightbox */}
      {isZoomOpen && (
        <div
          onClick={() => setIsZoomOpen(false)}
          className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setIsZoomOpen(false)}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-stone-900 flex items-center justify-center shadow-lg cursor-pointer"
            aria-label="Close zoom view"
          >
            <X className="w-5 h-5" />
          </button>

          <img
            src={currentImage}
            alt={saree.name}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[88vh] object-contain rounded-2xl shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
