import React from 'react';

/**
 * Corner-to-corner diagonal "SOLD OUT" banner overlay for saree images.
 */
export default function SoldOutOverlay({ size = 'card' }) {
  const isDetail = size === 'detail';

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-stone-950/35 overflow-hidden"
      aria-label="Sold Out"
    >
      <div
        className={`w-[175%] shrink-0 -rotate-45 bg-rose-600/95 text-center shadow-lg border-y border-white/35 ${
          isDetail ? 'py-2.5 sm:py-3.5' : 'py-1.5 sm:py-2'
        }`}
      >
        <span
          className={`text-white font-sans font-extrabold uppercase tracking-[0.26em] drop-shadow-xs block ${
            isDetail ? 'text-sm sm:text-lg md:text-xl' : 'text-[11px] sm:text-sm md:text-base'
          }`}
        >
          Sold Out
        </span>
      </div>
    </div>
  );
}
