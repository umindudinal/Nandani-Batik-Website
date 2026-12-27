import React from 'react';
import {
  ShieldCheck,
  Feather,
  Heart,
  Sparkles,
  ArrowRight,
  MessageCircle,
  MapPin,
  Truck,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { CONTACT_INFO } from '../data/contactInfo';
import saree_1_2 from '../assets/images/sarees/saree 1.2.png';
import saree_3_1 from '../assets/images/sarees/saree 3.1.png';

export default function AboutPage({ setActivePage }) {
  const { navigateTo } = useCart();

  const handleNav = (page, category = 'all') => {
    if (navigateTo) {
      navigateTo(page, category);
    } else if (setActivePage) {
      setActivePage(page);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const highlights = [
    {
      label: 'Craftsmanship',
      value: '100% Batik',
      note: 'Genuine hand-waxed artistry',
    },
    {
      label: 'Signature Fabrics',
      value: '2 Voile Weaves',
      note: 'Normal Voil & Super Voil',
    },
    {
      label: 'Islandwide Reach',
      value: '25 Districts',
      note: 'Cash on Delivery available',
    },
    {
      label: 'Our Showroom',
      value: 'Medirigiriya',
      note: 'Nandani Saree Center',
    },
  ];

  const values = [
    {
      num: '01',
      icon: ShieldCheck,
      title: '100% Authentic Batik Artistry',
      description:
        'We never use flat synthetic prints or machine transfers. Every Nandani saree carries genuine hand-waxed motifs with rich depth on both sides of the fabric.',
    },
    {
      num: '02',
      icon: Feather,
      title: 'Normal Voil & Super Voil Exclusively',
      description:
        'We craft exclusively with breathable Normal Voil and ultra-soft Super Voil weaves tailored for graceful draping and cool comfort in Sri Lanka’s tropical climate.',
    },
    {
      num: '03',
      icon: Heart,
      title: 'Empowering Local Artisans',
      description:
        'Our batik sarees are crafted in partnership with dedicated Sri Lankan women artisans, supporting family livelihoods and preserving traditional cultural heritage.',
    },
    {
      num: '04',
      icon: Sparkles,
      title: 'Lasting Colour & Complete Drapes',
      description:
        'Vibrant, colourfast finishes engineered to resist fading wash after wash, thoughtfully paired with a matching unstitched batik blouse piece.',
    },
  ];

  return (
    <div className="bg-brand-cream min-h-screen text-stone-800 antialiased selection:bg-[#0b1a30] selection:text-white">
      {/* 1. EDITORIAL SPLIT BRAND STORY HERO */}
      <section className="bg-white border-b border-stone-200/80 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Story Column */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6 text-center lg:text-left">

              <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#0b1a30] tracking-tight leading-[1.12]">
                Celebrating Authentic Sri Lankan Voile Batik
              </h1>

              <div className="space-y-3.5 text-xs sm:text-sm text-stone-600 font-light leading-relaxed max-w-xl mx-auto lg:mx-0">
                <p>
                  Born from a deep love for Sri Lankan heritage, Nandani Batik brings you thoughtfully handcrafted Normal Voil and Super Voil batik sarees designed for timeless everyday elegance and cherished family celebrations.
                </p>
                <p>
                  From soft florals to classic traditional motifs, every piece reflects patient human artistry — never mass-produced digital prints — so each drape feels uniquely yours.
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3">
                <button
                  onClick={() => handleNav('shop', 'all')}
                  className="bg-[#0b1a30] hover:bg-brand-blue-800 text-white px-7 py-3.5 rounded-full text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                >
                  <span>Explore Saree Collection</span>
                  <ArrowRight className="w-4 h-4 text-amber-300" />
                </button>

                <button
                  onClick={() => handleNav('contact')}
                  className="border border-stone-300 hover:border-[#0b1a30] text-stone-800 px-6 py-3.5 rounded-full text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-amber-700" />
                  <span>Visit Showroom</span>
                </button>
              </div>
            </div>

            {/* Right Asymmetric Portrait Collage */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-3 sm:gap-5 items-center max-w-lg mx-auto">
                <div className="aspect-3/4 rounded-3xl overflow-hidden border border-stone-200/80 shadow-md bg-stone-100 -translate-y-2 sm:-translate-y-3">
                  <img
                    src={saree_3_1}
                    alt="Crimson Traditional Mandala Voile Batik Saree"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="aspect-3/4 rounded-3xl overflow-hidden border border-stone-200/80 shadow-md bg-stone-100 translate-y-2 sm:translate-y-3">
                  <img
                    src={saree_1_2}
                    alt="Handcrafted Colorful Star Motif Batik Saree"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12 sm:space-y-16">
        {/* 2. DARK SAPPHIRE HIGHLIGHTS BANNER */}
        <section className="bg-[#0b1a30] text-white rounded-3xl p-4 sm:p-10 shadow-xl relative overflow-hidden">
          <div className="absolute -bottom-24 -right-24 w-64 h-64 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-8 relative z-10">
            {highlights.map((item, idx) => (
              <div
                key={idx}
                className="bg-white/5 border border-white/10 rounded-2xl p-3.5 sm:p-5 space-y-1.5"
              >
                <span className="text-[10px] font-mono uppercase tracking-widest text-amber-300 block">
                  {item.label}
                </span>
                <div className="font-serif text-xl sm:text-2xl font-medium text-white">
                  {item.value}
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 font-light">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. WHY CHOOSE NANDANI BATIK (4 BENTO PILLAR CARDS) */}
        <section className="space-y-8">
          <div className="text-center max-w-xl mx-auto">
            <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-amber-800 font-semibold block mb-1">
              Our Promise
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#0b1a30]">
              What Defines Nandani Batik
            </h2>
            <p className="text-xs text-stone-500 font-light mt-1">
              Quality standards crafted into every Normal Voil and Super Voil saree
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {values.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.num}
                  className="bg-white border border-stone-200/90 rounded-3xl p-6 sm:p-8 shadow-2xs flex flex-col justify-between space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-brand-cream border border-stone-200/80 flex items-center justify-center text-[#0b1a30]">
                      <Icon className="w-5 h-5 text-amber-700" />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-brand-cream border border-stone-200/80 text-[10px] font-mono font-semibold text-stone-500">
                      {val.num}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-serif text-lg sm:text-xl font-medium text-[#0b1a30]">
                      {val.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-600 font-light leading-relaxed">
                      {val.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. ATELIER QUOTE & MEDIRIGIRIYA SHOWROOM CALLOUT */}
        <section className="bg-white border border-stone-200/90 rounded-3xl p-6 sm:p-12 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
              <div className="flex items-center justify-center lg:justify-start gap-3">
                <div className="w-12 h-12 rounded-full border-2 border-stone-200 overflow-hidden shrink-0">
                  <img
                    src="/nandani-logo.jpg"
                    alt="Nandani Batik Seal"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-left">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-amber-800 font-semibold block">
                    {CONTACT_INFO.shopName}
                  </span>
                  <span className="text-xs text-stone-500">{CONTACT_INFO.shortAddress}</span>
                </div>
              </div>

              <blockquote className="font-serif italic text-base sm:text-xl text-stone-900 leading-relaxed">
                "A batik saree is never merely a garment; it is a living expression of Sri Lankan patience, artistry, and enduring grace."
              </blockquote>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-stone-500 pt-1">
                <span className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-emerald-700" />
                  Islandwide Cash on Delivery
                </span>
                <span>•</span>
                <span>{CONTACT_INFO.hoursSummary}</span>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-3">
              <a
                href={`https://wa.me/${CONTACT_INFO.whatsappNumber}?text=${encodeURIComponent(
                  'Hello Nandani Batik, I would like to inquire about your Normal Voil & Super Voil sarees.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#0b1a30] hover:bg-brand-blue-800 text-white px-6 py-3.5 rounded-full text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Chat on WhatsApp ({CONTACT_INFO.whatsappDisplay})</span>
              </a>

              <button
                onClick={() => handleNav('shop', 'super-voil')}
                className="w-full bg-brand-cream hover:bg-stone-100 border border-stone-300 text-[#0b1a30] px-6 py-3.5 rounded-full text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Shop Super Voil Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
