import React from 'react';
import { CheckCircle2, Info, AlertCircle } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function Toast() {
  const { toast } = useCart();
  if (!toast) return null;

  return (
    <div className="fixed bottom-20 sm:bottom-6 inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 z-50 flex justify-center pointer-events-none animate-fadeIn">
      <div className="pointer-events-auto max-w-md bg-[#0b1a30] text-white px-4 sm:px-5 py-3 rounded-2xl shadow-2xl border border-amber-300/30 flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm font-semibold">
        {toast.type === 'info' ? (
          <Info className="w-4 h-4 text-sky-400 shrink-0" />
        ) : toast.type === 'error' ? (
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        )}
        <span className="leading-snug">{toast.message}</span>
      </div>
    </div>
  );
}
