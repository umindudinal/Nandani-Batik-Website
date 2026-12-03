import React from 'react';
import { MessageCircle, ArrowRight } from 'lucide-react';

export default function CustomOrderBanner({ setActivePage }) {
  const whatsappCustomMessage = encodeURIComponent(
    'Hello Nandani Batik! I would like to consult with your design team about a custom-made batik saree colorway.'
  );

  return (
    <section className="py-16 bg-brand-cream border-t border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0b1a30] p-8 sm:p-12 lg:p-16 text-white relative">
          <div className="max-w-3xl space-y-4">
            <span className="text-[11px] font-mono tracking-widest uppercase text-amber-300">
              Atelier Consultation
            </span>

            <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-medium text-white leading-tight">
              Commission a Custom Colorway or Signature Batik Saree
            </h2>

            <p className="text-amber-200/90 text-sm sm:text-base font-normal">
              Create handcrafted batik sarees tailored exclusively to your preferred colour palette and fabric weave.
            </p>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl pt-1">
              Whether you wish to commission a custom colorway, coordinate matching sarees for a family celebration or group event, or request a bespoke pallu motif, our atelier craftsmen work directly with your vision.
            </p>

            <div className="pt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <a
                href={`https://wa.me/94778924115?text=${whatsappCustomMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3.5 text-xs uppercase tracking-wider transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Consult on WhatsApp</span>
              </a>

              <button
                onClick={() => {
                  setActivePage('shop');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center justify-center gap-2 border border-white/25 hover:bg-white/10 text-white font-medium px-6 py-3.5 text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                <span>Explore Full Collection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
