import React, { useState, useEffect } from 'react';
import {
  Search,
  Heart,
  ShoppingCart,
  Menu,
  X,
  PhoneCall,
  User,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function Navbar({ activePage, setActivePage, selectedCategory, setSelectedCategory }) {
  const {
    cartCount,
    wishlist,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsSearchOpen,
    customerProfile,
    sarees = [],
    navigateTo,
  } = useCart();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleNavClick = (pageId, categoryId = null) => {
    if (navigateTo) {
      navigateTo(pageId, categoryId);
    } else {
      if (categoryId !== null && setSelectedCategory) {
        setSelectedCategory(categoryId);
      }
      setActivePage(pageId);
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
    <header
      className={`sticky top-0 z-40 bg-white/95 backdrop-blur-md transition-all duration-200 ${isScrolled
        ? 'shadow-md shadow-[#0b1a30]/8 py-1.5'
        : 'border-b border-slate-100 py-1.5 sm:py-2'
        }`}
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-4 lg:px-6">
        <div className="flex items-center justify-between gap-2 lg:gap-4 flex-nowrap">
          {/* Left Group: Mobile Hamburger + Logo & Brand Identity */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink-0">
            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden -ml-1.5 w-9 h-9 flex items-center justify-center text-[#0b1a30] hover:bg-slate-100 rounded-lg transition-colors shrink-0"
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Logo & Brand Identity */}
            <div
              onClick={() => handleNavClick('home')}
              className="flex items-center gap-1.5 sm:gap-2 cursor-pointer group shrink-0 min-w-0"
            >
              <div className="relative w-8 h-8 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full overflow-hidden group-hover:scale-105 transition-transform duration-200 bg-white shrink-0">
                <img
                  src="/nandani-logo.jpg"
                  alt="Nandani Batik Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col whitespace-nowrap min-w-0">
                <span className="font-serif text-[15px] sm:text-lg md:text-xl font-bold tracking-tight text-[#0b1a30] leading-tight group-hover:text-brand-blue-800 transition-colors whitespace-nowrap">
                  Nandani Batik
                </span>
              </div>
            </div>
          </div>

          {/* Desktop Navigation Links - Single row, no line wraps */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1.5 flex-nowrap whitespace-nowrap">
            <button
              onClick={() => handleNavClick('home')}
              className={`px-2.5 py-2 text-xs xl:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${activePage === 'home'
                ? 'text-[#0b1a30] bg-[#0b1a30]/8 font-bold'
                : 'text-slate-700 hover:text-[#0b1a30] hover:bg-slate-100/80'
                }`}
            >
              Home
            </button>

            {/* Batik Sarees Link */}
            <button
              onClick={() => handleNavClick('shop', 'all')}
              className={`px-2.5 py-2 text-xs xl:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${activePage === 'shop'
                ? 'text-[#0b1a30] bg-[#0b1a30]/8 font-bold'
                : 'text-slate-700 hover:text-[#0b1a30] hover:bg-slate-100/80'
                }`}
            >
              Batik Sarees
            </button>

            <button
              onClick={() => handleNavClick('handloom', 'handloom')}
              className={`px-2.5 py-2 text-xs xl:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${activePage === 'handloom'
                ? 'text-[#0b1a30] bg-[#0b1a30]/8 font-bold'
                : 'text-slate-700 hover:text-[#0b1a30] hover:bg-slate-100/80'
                }`}
            >
              Handloom Sarees
            </button>

            <button
              onClick={() => handleNavClick('about')}
              className={`px-2.5 py-2 text-xs xl:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${activePage === 'about'
                ? 'text-[#0b1a30] bg-[#0b1a30]/8 font-bold'
                : 'text-slate-700 hover:text-[#0b1a30] hover:bg-slate-100/80'
                }`}
            >
              About Us
            </button>

            <button
              onClick={() => handleNavClick('contact')}
              className={`px-2.5 py-2 text-xs xl:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${activePage === 'contact'
                ? 'text-[#0b1a30] bg-[#0b1a30]/8 font-bold'
                : 'text-slate-700 hover:text-[#0b1a30] hover:bg-slate-100/80'
                }`}
            >
              Contact Us
            </button>

            <button
              onClick={() => handleNavClick('track-order')}
              className={`px-2.5 py-2 text-xs xl:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${activePage === 'track-order'
                ? 'text-[#0b1a30] bg-[#0b1a30]/8 font-bold'
                : 'text-slate-700 hover:text-[#0b1a30] hover:bg-slate-100/80'
                }`}
            >
              Track Order
            </button>
          </nav>

          {/* Right Action Icons & Direct Cart */}
          <div className="flex items-center gap-0.5 sm:gap-2 shrink-0 flex-nowrap -mr-1.5 sm:mr-0">
            {/* Search Trigger */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="w-9 h-9 flex items-center justify-center text-slate-700 hover:text-[#0b1a30] hover:bg-slate-100 rounded-full transition-colors shrink-0"
              title="Search Sarees"
              aria-label="Search Sarees"
            >
              <Search className="w-4.5 h-4.5 sm:w-4 sm:h-4" />
            </button>

            {/* Wishlist Button */}
            <button
              onClick={() => setIsWishlistOpen(true)}
              className="w-9 h-9 flex items-center justify-center text-slate-700 hover:text-red-600 hover:bg-red-50 rounded-full relative transition-colors shrink-0"
              title="Saved Sarees"
              aria-label="Wishlist"
            >
              <Heart className="w-4.5 h-4.5 sm:w-4 sm:h-4" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Customer Login / Account Trigger */}
            <button
              onClick={() => handleNavClick(customerProfile ? 'profile' : 'login')}
              className={`w-9 h-9 sm:w-auto sm:h-9 flex items-center justify-center gap-1.5 sm:px-2.5 rounded-full text-xs font-medium transition-all shrink-0 cursor-pointer ${
                customerProfile
                  ? 'bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100'
                  : 'text-slate-700 hover:text-[#0b1a30] hover:bg-slate-100'
              }`}
              title={
                customerProfile
                  ? `Signed in as ${customerProfile.fullName}`
                  : 'Customer Login'
              }
              aria-label="Customer Account"
            >
              {customerProfile?.photoURL ? (
                <img
                  src={customerProfile.photoURL}
                  alt={customerProfile.fullName || 'User'}
                  className="w-5 h-5 sm:w-4 sm:h-4 rounded-full object-cover"
                />
              ) : (
                <User className={`w-4.5 h-4.5 sm:w-4 sm:h-4 ${customerProfile ? 'text-amber-600' : 'text-slate-700 sm:text-slate-600'}`} />
              )}
              <span className="hidden sm:inline font-sans text-xs">
                {customerProfile
                  ? customerProfile.fullName.split(' ')[0]
                  : 'Login'}
              </span>
            </button>

            {/* Cart Drawer Trigger - Clean cart icon with count badge */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative w-9 h-9 flex items-center justify-center text-slate-700 hover:text-[#0b1a30] hover:bg-slate-100 rounded-full transition-colors shrink-0 cursor-pointer"
              title="Shopping Cart"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-4.5 h-4.5 sm:w-4 sm:h-4" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>

      {/* Mobile Navigation Slide-Over Drawer (Viewport-fixed so it always opens where you are scrolled) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex animate-fadeIn">
          {/* Backdrop */}
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-2xs"
            aria-hidden="true"
          />

          {/* Slide-Over Panel */}
          <div className="relative z-10 w-[85vw] max-w-xs h-dvh bg-white shadow-2xl flex flex-col">
            {/* Drawer Header */}
            <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div
                onClick={() => handleNavClick('home')}
                className="flex items-center gap-2 cursor-pointer"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-200 bg-white shrink-0">
                  <img
                    src="/nandani-logo.jpg"
                    alt="Nandani Batik Logo"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="font-serif text-base font-bold text-[#0b1a30]">
                  Nandani Batik
                </span>
              </div>

              <button
                onClick={() => setMobileMenuOpen(false)}
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-600 transition-colors"
                aria-label="Close Navigation Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Links */}
            <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1.5">
              <button
                onClick={() => handleNavClick('home')}
                className={`w-full text-left px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors ${activePage === 'home'
                  ? 'bg-[#0b1a30] text-white'
                  : 'text-slate-800 hover:bg-slate-50 active:bg-slate-100'
                  }`}
              >
                Home
              </button>
              <button
                onClick={() => handleNavClick('shop', 'all')}
                className={`w-full text-left px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors ${activePage === 'shop'
                  ? 'bg-[#0b1a30] text-white'
                  : 'text-slate-800 hover:bg-slate-50 active:bg-slate-100'
                  }`}
              >
                Batik Sarees
              </button>
              <button
                onClick={() => handleNavClick('handloom', 'handloom')}
                className={`w-full text-left px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors ${activePage === 'handloom'
                  ? 'bg-[#0b1a30] text-white'
                  : 'text-slate-800 hover:bg-slate-50 active:bg-slate-100'
                  }`}
              >
                Handloom Sarees
              </button>
              <button
                onClick={() => handleNavClick('about')}
                className={`w-full text-left px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors ${activePage === 'about'
                  ? 'bg-[#0b1a30] text-white'
                  : 'text-slate-800 hover:bg-slate-50 active:bg-slate-100'
                  }`}
              >
                About Us
              </button>
              <button
                onClick={() => handleNavClick('contact')}
                className={`w-full text-left px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors ${activePage === 'contact'
                  ? 'bg-[#0b1a30] text-white'
                  : 'text-slate-800 hover:bg-slate-50 active:bg-slate-100'
                  }`}
              >
                Contact Us
              </button>
              <button
                onClick={() => handleNavClick('track-order')}
                className={`w-full text-left px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors ${activePage === 'track-order'
                  ? 'bg-[#0b1a30] text-white'
                  : 'text-slate-800 hover:bg-slate-50 active:bg-slate-100'
                  }`}
              >
                Track Order
              </button>

              {/* Mobile Customer Login Link */}
              <div className="pt-2">
                <button
                  onClick={() => handleNavClick(customerProfile ? 'profile' : 'login')}
                  className="w-full text-left px-3.5 py-3 rounded-xl text-sm font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <User className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="truncate">
                      {customerProfile
                        ? `Account (${customerProfile.fullName.split(' ')[0]})`
                        : 'Customer Login'}
                    </span>
                  </div>
                  <span className="text-[11px] uppercase font-mono tracking-wider font-bold text-amber-700 shrink-0 ml-2">
                    {customerProfile ? 'Profile' : 'Sign In'}
                  </span>
                </button>
              </div>
            </div>

            {/* Sticky Bottom WhatsApp Callout */}
            <div className="px-3.5 pt-3 pb-safe border-t border-slate-100 bg-white shrink-0">
              <a
                href="https://wa.me/94713955066?text=Hello%20Nandani%20Batik,%20I%20am%20interested%20in%20your%20sarees"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-sm"
              >
                <PhoneCall className="w-4 h-4 shrink-0" />
                <span>Chat via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
