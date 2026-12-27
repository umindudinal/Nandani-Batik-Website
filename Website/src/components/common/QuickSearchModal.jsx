import React, { useState, useMemo, useEffect } from 'react';
import { Search, X, ArrowRight, Star } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function QuickSearchModal() {
  const { sarees, isSearchOpen, setIsSearchOpen, openSareePage } = useCart();
  const [query, setQuery] = useState('');

  const filteredSarees = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return (sarees || []).filter(
      (s) =>
        (s.name || '').toLowerCase().includes(q) ||
        (s.sinhalaName || '').toLowerCase().includes(q) ||
        (s.fabric || '').toLowerCase().includes(q) ||
        (s.primaryColor || '').toLowerCase().includes(q) ||
        (s.categoryLabel || '').toLowerCase().includes(q) ||
        (s.id || '').toLowerCase().includes(q)
    );
  }, [query, sarees]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsSearchOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSearchOpen, setIsSearchOpen]);

  if (!isSearchOpen) return null;

  return (
    <div
      onClick={() => setIsSearchOpen(false)}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-start justify-center pt-3 sm:pt-20 p-2.5 sm:p-4 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white rounded-2xl sm:rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-100"
      >
        {/* Search Input Bar */}
        <div className="p-3.5 sm:p-5 border-b border-slate-100 flex items-center gap-2.5 sm:gap-3 bg-slate-50">
          <Search className="w-5 h-5 text-[#0b1a30] shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search sarees by name, fabric, color..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-base sm:text-base font-medium text-slate-900 focus:outline-none min-w-0"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-slate-400 hover:text-slate-600 px-2 py-1 text-xs shrink-0"
            >
              Clear
            </button>
          )}
          <button
            onClick={() => setIsSearchOpen(false)}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-200 text-slate-500 transition-colors shrink-0"
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Suggestion Pills */}
        <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 border-b border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs text-slate-600 bg-white">
          <span className="font-semibold text-slate-400 shrink-0">Popular:</span>
          {['Super Voil', 'Normal Voil', 'Dark Blue', 'Floral', 'Emerald', 'Nil Manel'].map(
            (tag) => (
              <button
                key={tag}
                onClick={() => setQuery(tag)}
                className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-[#0b1a30] hover:text-white transition-colors shrink-0"
              >
                {tag}
              </button>
            )
          )}
        </div>

        {/* Results Area */}
        <div className="max-h-[65dvh] sm:max-h-96 overflow-y-auto p-3.5 sm:p-5">
          {!query.trim() ? (
            <div className="text-center py-10 text-slate-400 text-xs">
              Type keywords above to discover exquisite handcrafted Nandani Batik sarees.
            </div>
          ) : filteredSarees.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs">
              No matching sarees found for "{query}". Try searching for "Super Voil", "Normal Voil", or "Blue".
            </div>
          ) : (
            <div className="space-y-3">
              <div className="text-xs font-semibold text-slate-400 mb-2">
                Found {filteredSarees.length} {filteredSarees.length === 1 ? 'saree' : 'sarees'}:
              </div>
              {filteredSarees.map((saree) => (
                <div
                  key={saree.id}
                  onClick={() => openSareePage(saree)}
                  className="flex items-center gap-3.5 p-2.5 rounded-2xl border border-slate-100 hover:border-[#0b1a30]/30 hover:bg-slate-50 cursor-pointer transition-all group"
                >
                  <img
                    src={saree.image && saree.image.trim() ? saree.image.trim() : '/sarees/saree 1.1.png'}
                    alt={saree.name}
                    className="w-14 h-16 rounded-xl object-cover shrink-0 bg-slate-100"
                    onError={(e) => {
                      e.target.src = '/sarees/saree 1.1.png';
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif text-sm font-semibold text-slate-900 group-hover:text-[#0b1a30] transition-colors line-clamp-1">
                      {saree.name}
                    </h4>
                    {saree.sinhalaName && (
                      <p className="text-xs text-slate-600 line-clamp-1">{saree.sinhalaName}</p>
                    )}
                    <p className="text-[11px] text-slate-500">{saree.fabric}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-bold text-[#0b1a30]">
                        Rs. {saree.price.toLocaleString()}
                      </span>
                      <span className="text-[10px] bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded font-medium">
                        {saree.categoryLabel}
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#0b1a30] group-hover:translate-x-1 transition-all" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
