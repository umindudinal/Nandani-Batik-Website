import React from 'react';
import { RefreshCw, Menu, LogOut } from 'lucide-react';

export default function Header({
  activeTab,
  setActiveTab,
  adminUser,
  onRefresh,
  isRefreshing,
  onToggleMobileMenu,
  onLogout,
}) {
  const titles = {
    overview: {
      title: 'Operations Overview',
      subtitle: 'Real-time sales performance, inventory status, and recent orders',
    },
    sarees: {
      title: 'Saree Catalog & Inventory',
      subtitle: 'Manage batik collections, pricing, photos, and stock availability',
    },
    orders: {
      title: 'Customer Orders',
      subtitle: 'Review and process incoming website orders and customer dispatches',
    },
    customers: {
      title: 'Customer Directory & Profiles',
      subtitle: 'Review registered clients, contact numbers, primary delivery locations, and order histories',
    },
    profile: {
      title: 'Admin Profile & Security',
      subtitle: 'Manage administrator account details, login identity, and password security',
    },
  };

  const current = titles[activeTab] || titles.overview;

  return (
    <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        {/* Mobile Hamburger Menu Toggle */}
        <button
          onClick={onToggleMobileMenu}
          className="p-1.5 -ml-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden transition-colors shrink-0"
          title="Open Navigation Menu"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight truncate">
            {current.title}
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate hidden sm:block">
            {current.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Refresh button */}
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh Data from Server"
          className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
        </button>

        {/* Admin Profile Trigger & Logout */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab?.('profile')}
            className={`flex items-center gap-2 rounded-full pr-2.5 pl-1 py-1 transition-colors cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-slate-100 text-slate-900'
                : 'hover:bg-slate-100/80 text-slate-700'
            }`}
            title="Admin Profile & Security"
          >
            <div className="w-7 h-7 rounded-full overflow-hidden border border-slate-200 bg-white shadow-xs shrink-0">
              <img
                src="/nandani-logo.jpg"
                alt={adminUser?.fullName || 'Nandani Batik'}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="hidden md:inline text-xs font-semibold max-w-[130px] truncate">
              {adminUser?.fullName || 'Admin Profile'}
            </span>
          </button>

          {onLogout && (
            <button
              onClick={onLogout}
              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors ml-0.5 shrink-0 cursor-pointer"
              title="Sign Out of Dashboard"
              aria-label="Sign Out"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
