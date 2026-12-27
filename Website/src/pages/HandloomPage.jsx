import React, { useState, useMemo } from 'react';
import {
  Search,
  Sparkles,
  Loader2,
  MessageCircle,
  ArrowRight,
  Layers,
  ShieldCheck,
  Truck,
  RotateCcw,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { MAIN_COLOURS, isHandloomSaree } from '../data/categories';
import SareeCard from '../components/sarees/SareeCard';

export default function HandloomPage() {
  const { sarees, isSareesLoading, navigateTo, setActivePage } = useCart();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedColour, setSelectedColour] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  const handloomCatalog = useMemo(
    () => (sarees || []).filter(isHandloomSaree),
    [sarees]
  );

  const filteredSarees = useMemo(() => {
    return handloomCatalog
      .filter((saree) => {
        if (selectedColour !== 'all') {
          const target = selectedColour.toLowerCase();
          const mainCol = (saree.mainColour || '').toLowerCase();
          const primaryCol = (saree.primaryColor || '').toLowerCase();
          const palette = mainCol
            .split(',')
            .map((c) => c.trim())
            .filter(Boolean);
          const match =
            palette.includes(target) ||
            mainCol.includes(target) ||
            primaryCol.includes(target);
          if (!match) return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matches =
            (saree.name && saree.name.toLowerCase().includes(q)) ||
            (saree.sinhalaName && saree.sinhalaName.toLowerCase().includes(q)) ||
            (saree.fabric && saree.fabric.toLowerCase().includes(q)) ||
            (saree.mainColour && saree.mainColour.toLowerCase().includes(q)) ||
            (saree.designType && saree.designType.toLowerCase().includes(q));
          if (!matches) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return (Number(a.price) || 0) - (Number(b.price) || 0);
        if (sortBy === 'price-high') return (Number(b.price) || 0) - (Number(a.price) || 0);
        if (sortBy === 'newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
        return 0;
      });
  }, [handloomCatalog, selectedColour, searchQuery, sortBy]);

  const handleGoShop = () => {
    if (navigateTo) navigateTo('shop', 'all');
    else if (setActivePage) setActivePage('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedColour('all');
    setSortBy('featured');
  };

  const hasActiveFilters = searchQuery.trim() !== '' || selectedColour !== 'all';

  return (
    <div className="bg-brand-cream min-h-screen text-stone-800 antialiased selection:bg-[#0b1a30] selection:text-white">
      {/* Editorial Hero Header */}
      <section className="relative border-b border-stone-200/80 bg-white/75 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-[10px] md:text-xs font-mono uppercase tracking-widest text-amber-800 font-semibold mb-2">
                <span>Sri Lankan Handwoven Loom Craft</span>
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-stone-900 font-medium tracking-tight">
                Handloom Sarees
              </h1>
              <p className="text-stone-600 text-xs sm:text-sm mt-3 leading-relaxed font-light">
                Explore authentic Sri Lankan handloom cotton sarees curated by Nandani Batik. Woven thread-by-thread on traditional wooden looms for breathable all-day comfort, rich texture, and graceful drapes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8">
        {/* Controls Bar when Handloom Sarees exist */}
        {handloomCatalog.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pb-4 border-b border-stone-200/80">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search handloom sarees by name, colour, weave..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-full pl-10 pr-9 py-2 text-xs focus:outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 text-xs cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between md:justify-end gap-3 text-xs">
                <span className="text-stone-500">
                  Showing <strong className="text-stone-900">{filteredSarees.length}</strong>{' '}
                  {filteredSarees.length === 1 ? 'saree' : 'sarees'}
                </span>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-white border border-stone-200 rounded-full px-3.5 py-2 text-xs font-medium text-stone-700 focus:outline-none cursor-pointer"
                >
                  <option value="featured">Featured Weaves</option>
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Colour Filter Pills (Horizontal scroll on mobile, wrapped on desktop) */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
              <button
                type="button"
                onClick={() => setSelectedColour('all')}
                className={`px-3.5 py-2 sm:py-1.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer shrink-0 ${
                  selectedColour === 'all'
                    ? 'bg-[#0b1a30] text-white'
                    : 'bg-white border border-stone-200 text-stone-600 hover:border-stone-400'
                }`}
              >
                All Colours
              </button>
              {MAIN_COLOURS.map((col) => (
                <button
                  key={col.name}
                  type="button"
                  onClick={() => setSelectedColour(col.name)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer shrink-0 ${
                    selectedColour === col.name
                      ? 'bg-[#0b1a30] text-white'
                      : 'bg-white border border-stone-200 text-stone-600 hover:border-stone-400'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-stone-300 shrink-0"
                    style={{ backgroundColor: col.hex }}
                  />
                  <span>{col.name}</span>
                </button>
              ))}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 px-3 py-2 sm:py-1.5 rounded-full text-[11px] font-medium text-amber-800 hover:text-amber-950 cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Loading / Catalog / Empty States */}
        {isSareesLoading && handloomCatalog.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <Loader2 className="w-7 h-7 animate-spin text-[#0b1a30] mx-auto" />
            <p className="text-xs font-mono uppercase tracking-widest text-stone-500">
              Loading Handloom Collection...
            </p>
          </div>
        ) : handloomCatalog.length === 0 ? (
          <div className="bg-white rounded-3xl border border-stone-200/90 p-8 sm:p-12 text-center max-w-2xl mx-auto shadow-xs space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-800 flex items-center justify-center mx-auto">
              <Layers className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-800 font-semibold">
                Available In-Store • Coming Online Soon
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl text-stone-900">
                Our Handloom Collection Is Being Updated
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 font-light leading-relaxed">
                We carry fresh handwoven Sri Lankan Handloom Sarees at our Medirigiriya showroom and are adding photos online shortly. Contact us on WhatsApp to view available handloom colours right away.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <a
                href={`https://wa.me/94713955066?text=${encodeURIComponent(
                  'Hello Nandani Batik! I would like to see your available Handloom Sarees.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold uppercase tracking-widest transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>View via WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={handleGoShop}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0b1a30] hover:bg-stone-800 text-white text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer"
              >
                <span>Browse Batik Sarees</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-300" />
              </button>
            </div>
          </div>
        ) : filteredSarees.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-3">
            <h3 className="font-serif text-xl text-stone-900">No Matching Handloom Sarees</h3>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              Try clearing your search or selecting another colour filter to see all handloom drapes.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2 rounded-full bg-[#0b1a30] text-white text-xs font-medium cursor-pointer"
            >
              Show All Handloom Sarees
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredSarees.map((saree) => (
              <SareeCard key={saree.id} saree={saree} />
            ))}
          </div>
        )}

        {/* Handloom Craft Highlights Strip */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-stone-200/80">
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 space-y-1.5">
            <h3 className="font-serif text-base text-stone-900">Traditional Wooden Looms</h3>
            <p className="text-xs text-stone-600 font-light leading-relaxed">
              Handwoven using classic shuttles without power machinery, giving every saree an unmistakable artisanal texture.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 space-y-1.5">
            <h3 className="font-serif text-base text-stone-900">Breathable All-Day Comfort</h3>
            <p className="text-xs text-stone-600 font-light leading-relaxed">
              Pure cotton yarns ideal for Sri Lanka&apos;s tropical climate — perfect for office wear, teaching, and everyday elegance.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-stone-200/80 p-5 space-y-1.5">
            <h3 className="font-serif text-base text-stone-900">Islandwide Delivery &amp; COD</h3>
            <p className="text-xs text-stone-600 font-light leading-relaxed">
              Doorstep delivery across Sri Lanka with Cash on Delivery, or enjoy Free Delivery when paying via Bank Transfer.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
