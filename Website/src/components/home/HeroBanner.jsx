import React, { useState, useEffect } from 'react';
import { ArrowRight, MessageCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { CONTACT_INFO } from '../../data/contactInfo';

import bg_1 from '../../assets/images/background/bg 1.png';
import bg_2 from '../../assets/images/background/bg 2.png';
import bg_3 from '../../assets/images/background/bg 3.png';

export default function HeroBanner({ setActivePage, setSelectedCategory }) {
  const { navigateTo } = useCart();

  const slides = [
    {
      kicker: 'Nandani Batik • Sri Lanka',
      title: 'Handcrafted Voile Batik Sarees',
      subtitle:
        'Exclusive Normal Voil and Super Voil batik drapes crafted with timeless Sri Lankan artistry.',
      ctaText: 'Explore Collection',
      ctaCategory: 'all',
      image: bg_1,
    },
    {
      kicker: 'Signature Soft Drape',
      title: 'Fine Super Voil Elegance',
      subtitle:
        'Ultra-soft Super Voil sarees in vibrant hand-dyed hues, complete with matching blouse piece.',
      ctaText: 'Shop Super Voil',
      ctaCategory: 'super-voil',
      image: bg_2,
    },
    {
      kicker: 'Everyday Tropical Grace',
      title: 'Airy Normal Voil Sarees',
      subtitle:
        'Breathable, featherlight Normal Voil batik sarees tailored for effortless comfort all day.',
      ctaText: 'Shop Normal Voil',
      ctaCategory: 'normal-voil',
      image: bg_3,
    },
  ];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);

  const handleTouchStart = (e) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX === null) return;
    const deltaX = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(deltaX) > 45) {
      if (deltaX > 0) {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      } else {
        setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
      }
    }
    setTouchStartX(null);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const active = slides[currentSlide];

  const handleCategoryNav = (cat) => {
    if (navigateTo) {
      navigateTo('shop', cat);
    } else {
      if (setSelectedCategory) setSelectedCategory(cat);
      if (setActivePage) setActivePage('shop');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative bg-[#091526] text-white overflow-hidden"
    >
      {/* MOBILE PHOTOGRAPH TOP (Unobstructed view of saree model) */}
      <div className="relative md:hidden h-72 sm:h-96 w-full overflow-hidden">
        {slides.map((slide, idx) => (
          <img
            key={idx}
            src={slide.image}
            alt={slide.title}
            className={`absolute inset-0 w-full h-full object-cover object-[76%_15%] transition-all duration-700 ${
              idx === currentSlide
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-105 pointer-events-none'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-linear-to-t from-[#091526] via-[#091526]/20 to-transparent pointer-events-none" />
      </div>

      {/* DESKTOP WIDESCREEN FULL-BLEED BACKGROUND */}
      <div className="hidden md:block absolute inset-0 overflow-hidden">
        {slides.map((slide, idx) => (
          <img
            key={idx}
            src={slide.image}
            alt={slide.title}
            className={`absolute inset-0 w-full h-full object-cover object-[85%_15%] transition-all duration-1000 ${
              idx === currentSlide
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-105 pointer-events-none'
            }`}
          />
        ))}
        {/* Soft left-side gradient scrim only — keeps right-side model sunlit & vibrant */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(9,21,38,0.92) 0%, rgba(9,21,38,0.68) 38%, rgba(9,21,38,0.18) 60%, rgba(9,21,38,0) 78%)',
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-[#091526]/60 to-transparent pointer-events-none" />
      </div>

      {/* HERO FOREGROUND CONTENT */}
      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-2 pb-16 md:py-28 lg:py-32 xl:py-36">
        <div className="max-w-lg lg:max-w-xl space-y-5 text-center md:text-left">
          <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.26em] text-amber-300">
            <span className="w-5 h-px bg-amber-300/70 hidden md:inline-block" />
            <span>{active.kicker}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl font-normal text-white tracking-tight leading-[1.08]">
            {active.title}
          </h1>

          <p className="text-xs sm:text-sm lg:text-base text-slate-200/95 font-light leading-relaxed max-w-md mx-auto md:mx-0">
            {active.subtitle}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center md:justify-start gap-3">
            <button
              onClick={() => handleCategoryNav(active.ctaCategory)}
              className="bg-white hover:bg-amber-50 text-[#091526] font-semibold px-7 py-3.5 rounded-full text-xs uppercase tracking-widest flex items-center justify-center gap-2.5 transition-all shadow-md cursor-pointer"
            >
              <span>{active.ctaText}</span>
              <ArrowRight className="w-4 h-4 text-[#091526]" />
            </button>

            <a
              href={`https://wa.me/${CONTACT_INFO.whatsappNumber}?text=${encodeURIComponent(
                'Hello Nandani Batik, I would like to inquire about your Voile batik sarees.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-white/30 hover:border-white hover:bg-white/10 text-white font-medium px-6 py-3.5 rounded-full text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all backdrop-blur-2xs"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              <span>Order on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* MINIMAL SLIDE INDICATORS & ARROWS */}
      <div className="absolute bottom-5 inset-x-0 z-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentSlide
                    ? 'w-8 bg-amber-300'
                    : 'w-2.5 bg-white/35 hover:bg-white/60'
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
              }
              className="w-9 h-9 sm:w-8 sm:h-8 rounded-full border border-white/25 hover:border-white bg-[#091526]/50 hover:bg-[#091526]/70 text-white flex items-center justify-center transition-colors backdrop-blur-xs cursor-pointer"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
              className="w-9 h-9 sm:w-8 sm:h-8 rounded-full border border-white/25 hover:border-white bg-[#091526]/50 hover:bg-[#091526]/70 text-white flex items-center justify-center transition-colors backdrop-blur-xs cursor-pointer"
              aria-label="Next Slide"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
