import React, { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Overview from './components/Overview';
import SareeList from './components/SareeList';
import OrderList from './components/OrderList';
import CustomerList from './components/CustomerList';
import AdminProfile from './components/AdminProfile';
import SareeModal from './components/SareeModal';
import LoginPage from './components/LoginPage';
import Toast from './components/Toast';
import { api } from './api/client';
import { Loader2 } from 'lucide-react';

function readStoredAdminAuth() {
  try {
    const raw =
      localStorage.getItem('nandani_admin_auth') ||
      sessionStorage.getItem('nandani_admin_auth');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [adminUser, setAdminUser] = useState(readStoredAdminAuth);
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(readStoredAdminAuth()));

  const handleLoginSuccess = (sessionData) => {
    setAdminUser(sessionData || readStoredAdminAuth());
    setIsAuthenticated(true);
  };

  const handleAdminUpdated = useCallback((updatedAdmin) => {
    if (!updatedAdmin) return;
    setAdminUser((prev) => {
      const merged = {
        ...(prev || {}),
        id: updatedAdmin.id ?? prev?.id ?? null,
        username: updatedAdmin.username ?? prev?.username ?? '',
        email: updatedAdmin.email ?? prev?.email ?? '',
        user: updatedAdmin.email || updatedAdmin.username || prev?.user || '',
        fullName: updatedAdmin.fullName ?? prev?.fullName ?? 'Administrator',
        role: updatedAdmin.role ?? prev?.role ?? 'Administrator',
        lastLoginAt: updatedAdmin.lastLoginAt ?? prev?.lastLoginAt ?? null,
        createdAt: updatedAdmin.createdAt ?? prev?.createdAt ?? null,
      };
      try {
        if (localStorage.getItem('nandani_admin_auth')) {
          localStorage.setItem('nandani_admin_auth', JSON.stringify(merged));
        } else if (sessionStorage.getItem('nandani_admin_auth')) {
          sessionStorage.setItem('nandani_admin_auth', JSON.stringify(merged));
        }
      } catch {
        // Ignore storage errors
      }
      return merged;
    });
  }, []);

  const handleLogout = () => {
    try {
      localStorage.removeItem('nandani_admin_auth');
      sessionStorage.removeItem('nandani_admin_auth');
    } catch { }
    setAdminUser(null);
    setIsAuthenticated(false);
    showToast('You have been signed out safely.', 'info');
  };

  const getInitialTab = () => {
    try {
      const search = new URLSearchParams(window.location.search);
      const tab = search.get('tab');
      if (['overview', 'sarees', 'orders', 'customers', 'profile'].includes(tab)) {
        return tab;
      }
      const hash = window.location.hash.replace('#', '');
      if (['overview', 'sarees', 'orders', 'customers', 'profile'].includes(hash)) {
        return hash;
      }
    } catch { }
    return 'overview';
  };

  const [activeTab, setActiveTabState] = useState(getInitialTab);

  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    const targetUrl = tab === 'overview' ? window.location.pathname : `?tab=${tab}`;
    if (window.location.search !== (tab === 'overview' ? '' : `?tab=${tab}`)) {
      window.history.pushState({ tab }, '', targetUrl);
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setActiveTabState(getInitialTab());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  const readInitialDashboardCache = () => {
    try {
      const saved = localStorage.getItem('nandani_dashboard_cache');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  };
  const [initialCache] = useState(readInitialDashboardCache);

  const [sarees, setSarees] = useState(() => (Array.isArray(initialCache?.sarees) ? initialCache.sarees : []));
  const [orders, setOrders] = useState(() => (Array.isArray(initialCache?.orders) ? initialCache.orders : []));
  const [customers, setCustomers] = useState(() => (Array.isArray(initialCache?.customers) ? initialCache.customers : []));
  const [stats, setStats] = useState(() => initialCache?.stats || null);
  const [systemHealth, setSystemHealth] = useState(null);

  const [isLoading, setIsLoading] = useState(() => !(Array.isArray(initialCache?.sarees) && initialCache.sarees.length > 0));
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSaree, setEditingSaree] = useState(null);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const isFetchingRef = useRef(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const loadAllData = useCallback(async (isSilent = false) => {
    if (isSilent && isFetchingRef.current) return;
    isFetchingRef.current = true;
    if (!isSilent) setIsRefreshing(true);
    try {
      const [sareesRes, ordersRes, statsRes, healthRes, customersRes] =
        await Promise.allSettled([
          api.getSarees(),
          api.getOrders(),
          api.getStats(),
          api.getHealth(),
          api.getCustomers(),
        ]);

      let nextSarees;
      let nextOrders;
      let nextStats;
      let nextCustomers;

      if (sareesRes.status === 'fulfilled') {
        nextSarees = sareesRes.value;
        setSarees(sareesRes.value);
      }
      if (ordersRes.status === 'fulfilled') {
        nextOrders = ordersRes.value;
        setOrders(ordersRes.value);
      }
      if (statsRes.status === 'fulfilled') {
        nextStats = statsRes.value;
        setStats(statsRes.value);
      }
      if (healthRes.status === 'fulfilled') setSystemHealth(healthRes.value);
      if (customersRes.status === 'fulfilled') {
        nextCustomers = customersRes.value;
        setCustomers(customersRes.value);
      }

      try {
        const prev = JSON.parse(localStorage.getItem('nandani_dashboard_cache') || '{}');
        localStorage.setItem(
          'nandani_dashboard_cache',
          JSON.stringify({
            sarees: nextSarees ?? prev.sarees ?? [],
            orders: nextOrders ?? prev.orders ?? [],
            stats: nextStats ?? prev.stats ?? null,
            customers: nextCustomers ?? prev.customers ?? [],
          })
        );
      } catch {
        // Ignore storage quota errors
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      showToast('Could not reach backend server. Please make sure Backend is running.', 'error');
    } finally {
      isFetchingRef.current = false;
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    loadAllData(false);
    // Auto-poll updates every 12 seconds without overlapping slow requests
    const interval = setInterval(() => {
      loadAllData(true);
    }, 12000);

    // Instant refresh when user switches tabs or focuses the dashboard window
    const handleFocus = () => {
      loadAllData(true);
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isAuthenticated, loadAllData]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    const stored = readStoredAdminAuth();
    api
      .getAdminProfile({
        id: stored?.id,
        username: stored?.username,
        email: stored?.email,
      })
      .then((res) => {
        if (active && res?.admin) {
          handleAdminUpdated(res.admin);
        }
      })
      .catch(() => {
        // Ignore if backend is offline or legacy session
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, handleAdminUpdated]);

  // Open modal for Adding
  const handleOpenAddModal = () => {
    setEditingSaree(null);
    setIsModalOpen(true);
  };

  // Open modal for Editing
  const handleOpenEditModal = (saree) => {
    setEditingSaree(saree);
    setIsModalOpen(true);
  };

  // Notify storefront website in real-time
  const notifyStoreUpdated = () => {
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        const channel = new BroadcastChannel('nandani_store_sync');
        channel.postMessage({ type: 'SAREES_UPDATED', timestamp: Date.now() });
        channel.close();
      }
      localStorage.setItem('nandani_store_sync', Date.now().toString());
    } catch (e) {
      // ignore
    }
  };

  // Save / Update Saree
  const handleSaveSaree = async (payload) => {
    if (editingSaree) {
      await api.updateSaree(editingSaree.id, payload);
      showToast(`Saree "${payload.name}" updated successfully!`);
    } else {
      await api.createSaree(payload);
      showToast(`New saree "${payload.name}" added to catalog!`);
    }
    notifyStoreUpdated();
    loadAllData(true);
  };

  // Toggle Saree Field (inStock, isBestseller, isNew)
  const handleToggleField = async (id, field, value) => {
    // Optimistic UI update
    setSarees((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
    try {
      await api.toggleSareeField(id, field, value);
      showToast('Saree status updated');
      notifyStoreUpdated();
      loadAllData(true);
    } catch (err) {
      showToast(`Failed to update: ${err.message}`, 'error');
      loadAllData(true);
    }
  };

  // Delete Saree
  const handleDeleteSaree = async (id) => {
    try {
      await api.deleteSaree(id);
      showToast('Saree deleted from catalog', 'info');
      notifyStoreUpdated();
      loadAllData(true);
    } catch (err) {
      showToast(`Failed to delete saree: ${err.message}`, 'error');
    }
  };

  // Update Order Status / Payment Status
  const handleUpdateOrderStatus = async (id, status, paymentStatus) => {
    // Optimistic update
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              ...(status ? { status } : {}),
              ...(paymentStatus ? { paymentStatus } : {}),
            }
          : o
      )
    );
    try {
      await api.updateOrderStatus(id, status, paymentStatus);
      showToast(
        paymentStatus && !status
          ? `Payment status updated to "${paymentStatus}"`
          : `Order status updated to "${status}"`
      );
      loadAllData(true);
    } catch (err) {
      showToast(`Failed to update order status: ${err.message}`, 'error');
      loadAllData(true);
    }
  };

  // Delete Order
  const handleDeleteOrder = async (id) => {
    try {
      await api.deleteOrder(id);
      showToast('Order record removed', 'info');
      loadAllData(true);
    } catch (err) {
      showToast(`Failed to delete order: ${err.message}`, 'error');
    }
  };

  // Delete Customer
  const handleDeleteCustomer = async (id) => {
    try {
      await api.deleteCustomer(id);
      showToast('Customer record removed', 'info');
      loadAllData(true);
    } catch (err) {
      showToast(`Failed to delete customer: ${err.message}`, 'error');
    }
  };

  if (!isAuthenticated) {
    return (
      <>
        <LoginPage onLoginSuccess={handleLoginSuccess} />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-dvh bg-[#f8fafc] text-slate-700 flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#0b1a30] flex items-center justify-center text-amber-300 font-serif font-black text-xl shadow-xs">
          N
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
          <Loader2 size={14} className="animate-spin text-[#0b1a30]" />
          <span>Loading operations data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh lg:h-dvh flex bg-[#f8fafc] text-slate-800 lg:overflow-hidden relative">
      {/* Sidebar - Responsive Drawer on Mobile, Sticky on Desktop */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        stats={stats}
        adminUser={adminUser}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onLogout={handleLogout}
      />

      {/* Main Content Area - Scrollable Content */}
      <div className="flex-1 flex flex-col min-w-0 min-h-dvh lg:h-dvh lg:overflow-hidden">
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          adminUser={adminUser}
          onRefresh={() => loadAllData(false)}
          isRefreshing={isRefreshing}
          onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
          onLogout={handleLogout}
        />

        <main className="flex-1 lg:overflow-y-auto pb-8 sm:pb-0">
          {activeTab === 'overview' && (
            <Overview
              stats={stats}
              orders={orders}
              sarees={sarees}
              setActiveTab={setActiveTab}
              onOpenAddModal={handleOpenAddModal}
              systemHealth={systemHealth}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onToggleField={handleToggleField}
            />
          )}

          {activeTab === 'sarees' && (
            <SareeList
              sarees={sarees}
              onOpenAddModal={handleOpenAddModal}
              onOpenEditModal={handleOpenEditModal}
              onToggleField={handleToggleField}
              onDeleteSaree={handleDeleteSaree}
            />
          )}

          {activeTab === 'orders' && (
            <OrderList
              orders={orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onDeleteOrder={handleDeleteOrder}
            />
          )}

          {activeTab === 'customers' && (
            <CustomerList
              customers={customers}
              orders={orders}
              onDeleteCustomer={handleDeleteCustomer}
            />
          )}

          {activeTab === 'profile' && (
            <AdminProfile
              adminUser={adminUser}
              onAdminUpdated={handleAdminUpdated}
              onLogout={handleLogout}
              showToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Add / Edit Saree Modal */}
      <SareeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingSaree}
        existingSarees={sarees}
        onSave={handleSaveSaree}
      />

      {/* Global Toast */}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
