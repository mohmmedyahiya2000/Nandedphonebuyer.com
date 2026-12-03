import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import HomePage from './pages/HomePage';
import BrandModelsPage from './pages/BrandModelsPage';
import EvaluatePhonePage from './pages/EvaluatePhonePage';
import CheckoutPickupPage from './pages/CheckoutPickupPage';
import CustomerOrdersPage from './pages/CustomerOrdersPage';
import AdminPanelPage from './pages/AdminPanelPage';
import { MapPin, Smartphone } from 'lucide-react';

const PRIVATE_ADMIN_PATH = '/npb-owner-portal';

function isPrivateAdminLocation() {
  return (
    window.location.pathname === PRIVATE_ADMIN_PATH ||
    window.location.hash === `#${PRIVATE_ADMIN_PATH}`
  );
}

function AppShell() {
  const { toast } = useApp();
  const [routeState, setRouteState] = useState(() => ({
    page: isPrivateAdminLocation() ? 'admin' : 'home',
    params: {},
  }));

  useEffect(() => {
    const syncRoute = () => {
      if (isPrivateAdminLocation()) {
        setRouteState({ page: 'admin', params: {} });
      }
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  function navigate(page, params = {}) {
    setRouteState({ page, params });
    if (page === 'admin') {
      window.history.pushState({}, '', PRIVATE_ADMIN_PATH);
    } else if (window.location.pathname === PRIVATE_ADMIN_PATH || window.location.hash === `#${PRIVATE_ADMIN_PATH}`) {
      window.history.pushState({}, '', '/');
    }
    window.scrollTo(0, 0);
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar route={routeState.page} navigate={navigate} />

      <main className="flex-1">
        {routeState.page === 'home' && <HomePage navigate={navigate} />}
        {routeState.page === 'brands' && (
          <BrandModelsPage
            initialBrandId={routeState.params.brandId || 'all'}
            initialSearch={routeState.params.search || ''}
            navigate={navigate}
          />
        )}
        {routeState.page === 'evaluate' && (
          <EvaluatePhonePage
            modelId={routeState.params.modelId}
            initialVariant={routeState.params.initialVariant}
            initialCondition={routeState.params.initialCondition}
            navigate={navigate}
          />
        )}
        {routeState.page === 'checkout' && (
          <CheckoutPickupPage checkoutState={routeState.params} navigate={navigate} />
        )}
        {routeState.page === 'orders' && (
          <CustomerOrdersPage highlightOrderId={routeState.params.highlightOrderId} navigate={navigate} />
        )}
        {routeState.page === 'admin' && <AdminPanelPage />}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-10 mt-12 no-print">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-3 gap-8 text-xs">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-white font-display font-extrabold text-base">
              <Smartphone className="w-5 h-5 text-brand-400" />
              <span>Nanded Phone Buyer</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Nanded&apos;s trusted Cashify-style instant smartphone buyback platform. Free 90-minute doorstep pickup & spot UPI/Cash payment exclusively across Nanded city.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="font-bold text-white uppercase tracking-wider mb-2">Nanded Hub & Coverage</div>
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-brand-400" /> Vazirabad Main Road, Nanded - 431601
            </div>
            <p className="text-slate-400">PIN Codes: 431601, 431602, 431603, 431604, 431605, 431606</p>
            <p className="text-slate-400">Hours: 9:30 AM – 8:30 PM (All 7 Days)</p>
          </div>
          <div className="space-y-2">
            <div className="font-bold text-white uppercase tracking-wider mb-2">Quick Navigation</div>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => navigate('home')} className="hover:text-brand-400">Home</button>
              <button onClick={() => navigate('brands')} className="hover:text-brand-400">All Brands</button>
              <button onClick={() => navigate('orders')} className="hover:text-brand-400">Track My Order</button>
            </div>
          </div>
        </div>
      </footer>

      <AuthModal />

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-2xl shadow-2xl text-xs font-bold text-white border ${
            toast.type === 'error'
              ? 'bg-rose-600 border-rose-500'
              : toast.type === 'info'
              ? 'bg-slate-800 border-slate-700'
              : 'bg-emerald-600 border-emerald-500'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
