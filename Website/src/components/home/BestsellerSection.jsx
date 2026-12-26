import React, { useState } from 'react';
import { ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import SareeCard from '../sarees/SareeCard';

export default function BestsellerSection({ setActivePage, setSelectedCategory }) {
  const { sarees, isSareesLoading, navigateTo } = useCart();
  const [activeTab, setActiveTab] = useState('all');

  const categoriesList = [
    { id: 'all', label: 'All Sarees' },
    { id: 'normal-voil', label: 'Normal Voil' },
    { id: 'super-voil', label: 'Super Voil' },
  ];

  const filteredSarees =
    activeTab === 'all'
      ? sarees.slice(0, 8)
      : sarees
          .filter(
            (s) =>
              s.category === activeTab ||
              (activeTab === 'normal-voil' && s.fabricType === 'Normal Voil Sarees') ||
              (activeTab === 'super-voil' && s.fabricType === 'Super Voil Sarees')
          )
          .slice(0, 8);

  const handleViewAll = () => {
    if (navigateTo) {
      navigateTo('shop', activeTab);
    } else {
      if (setSelectedCategory) setSelectedCategory(activeTab);
      if (setActivePage) setActivePage('shop');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="py-12 sm:py-20 bg-brand-cream border-b border-stone-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Interactive Pill Filter */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8 sm:mb-12 pb-5 border-b border-stone-200/90">
          <div>
            <div className="text-[10px] sm:text-[11px] font-mono tracking-[0.22em] uppercase text-amber-800 mb-1">
              Atelier Selection
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-medium text-stone-900 leading-tight">
              Featured Saree Collection
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 font-light mt-1">
              Latest handcrafted Sri Lankan Voile batik sarees ready for dispatch
            </p>
          </div>

          {/* Clean Pill Switcher */}
          <div className="flex items-center gap-1.5 bg-white p-1 border border-stone-200/90 rounded-full self-start md:self-auto overflow-x-auto max-w-full no-scrollbar">
            {categoriesList.map((cat) => {
              const isSelected = activeTab === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveTab(cat.id)}
                  className={`px-3.5 sm:px-4 py-2 rounded-full text-xs font-medium tracking-wide whitespace-nowrap transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0b1a30] text-white shadow-2xs'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        {isSareesLoading ? (
          <div className="flex items-center justify-center py-20 text-stone-400">
            <Loader2 className="w-6 h-6 animate-spin text-[#0b1a30]" />
          </div>
        ) : filteredSarees.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {filteredSarees.map((saree) => (
              <SareeCard key={saree.id} saree={saree} />
            ))}
          </div>
        ) : sarees.length === 0 ? (
          <div className="text-center py-16 px-4 bg-white rounded-2xl border border-dashed border-stone-200 max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-full bg-stone-100 text-amber-800 flex items-center justify-center mx-auto mb-3">
              <Sparkles className="w-5 h-5" />
            </div>
            <p className="text-stone-800 text-sm font-serif font-bold">
              New Saree Collection Coming Soon
            </p>
            <p className="text-stone-500 text-xs mt-1.5 leading-relaxed">
              No sarees are currently listed in the store. Once added from the Dashboard, they will automatically appear here.
            </p>
          </div>
        ) : (
          <div className="text-center py-16 px-4 bg-white rounded-2xl border border-dashed border-stone-200 max-w-lg mx-auto">
            <p className="text-stone-700 text-sm font-medium">
              Sarees in this category are currently being crafted.
            </p>
            <button
              onClick={() => setActiveTab('all')}
              className="mt-3 px-4 py-2 bg-[#0b1a30] text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              View All Sarees
            </button>
          </div>
        )}

        {/* View All Button */}
        {sarees.length > 0 && (
          <div className="mt-10 sm:mt-14 text-center">
            <button
              onClick={handleViewAll}
              className="inline-flex items-center gap-2 bg-[#0b1a30] hover:bg-brand-blue-800 text-white px-8 py-3.5 rounded-full text-xs font-semibold uppercase tracking-widest transition-all duration-300 cursor-pointer shadow-xs"
            >
              <span>View Full Saree Catalog</span>
              <ArrowRight className="w-4 h-4 text-amber-300" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
