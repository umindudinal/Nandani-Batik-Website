import React from 'react';
import { Phone, Truck } from 'lucide-react';

export default function AnnouncementBar() {
  return (
    <div className="bg-[#0b1a30] text-slate-300 text-[10px] sm:text-[11px] py-1.5 sm:py-2 px-3.5 sm:px-4 lg:px-6 border-b border-[#1b2f4f]/60 tracking-wide sm:tracking-wider">
      <div className="max-w-7xl mx-auto flex flex-row justify-between items-center gap-2">
        {/* Left: Craft & Delivery Notice */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <span className="text-amber-300 font-medium truncate">
            <span className="sm:hidden">Handcrafted Batik • COD</span>
            <span className="hidden sm:inline">Handcrafted Batik Sarees of Sri Lanka</span>
          </span>
          <span className="hidden md:inline-block text-slate-600">•</span>
          <span className="hidden md:inline-block text-slate-400">
            Islandwide Delivery | Cash on Delivery (COD) Available
          </span>
        </div>

        {/* Right: Studio WhatsApp Hotline */}
        <div className="flex items-center gap-1 text-slate-300 shrink-0">
          <a
            href="https://wa.me/94713955066?text=Hello%20Nandani%20Batik,%20I%20would%20like%20to%20inquire%20about%20your%20sarees."
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 sm:gap-1.5 text-slate-300 hover:text-amber-300 transition-colors py-0.5"
          >
            <Phone className="w-3 h-3 text-emerald-400 shrink-0" />
            <span className="hidden sm:inline">WhatsApp:</span>
            <span className="font-semibold text-white tracking-normal whitespace-nowrap">+94 71 395 5066</span>
          </a>
        </div>
      </div>
    </div>
  );
}
