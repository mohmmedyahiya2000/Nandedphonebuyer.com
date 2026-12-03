import React, { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  ShieldCheck,
  User,
  LogOut,
  Package,
  LayoutDashboard,
  ChevronDown,
  Smartphone,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest } from '../utils/api';
import { PhoneIllustration } from './BrandPhoneArt';

export default function Navbar({ route, navigate }) {
  const { catalog, user, logout, openAuthModal, selectedLocality, setSelectedLocality } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [locDropdown, setLocDropdown] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinResult, setPinResult] = useState(null);

  const searchResults = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    return catalog.models
      .filter((m) => {
        const brand = catalog.brands.find((b) => b.id === m.brandId);
        return (
          m.name.toLowerCase().includes(q) ||
          m.series.toLowerCase().includes(q) ||
          (brand && brand.name.toLowerCase().includes(q))
        );
      })
      .slice(0, 8);
  }, [searchTerm, catalog]);

  async function handlePinCheck(e) {
    e.preventDefault();
    try {
      const res = await apiRequest(`/api/nanded/check?pincode=${encodeURIComponent(pinInput)}`);
      setPinResult(res);
      if (res.serviceable && res.localities?.length > 0) {
        setSelectedLocality(res.localities[0]);
      }
    } catch {
      setPinResult({ serviceable: false, message: 'Unable to check PIN right now.' });
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200/80 shadow-sm no-print">
      {/* Top Nanded-only strip */}
      <div className="bg-slate-900 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-400/30 font-semibold">
              <MapPin className="w-3 h-3" /> NANDED ONLY
            </span>
            <span className="text-slate-200">
              Free Doorstep Pickup across Vazirabad, CIDCO, Taroda Naka, Shivaji Nagar & all Nanded PINs (431601–431606)
            </span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-slate-300">
            <span>Instant UPI / Cash</span>
            <span>•</span>
            <span>Login to Reveal Exact Price</span>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Logo + Location */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-10 h-10 rounded-xl teal-pill-gradient flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display font-extrabold text-lg leading-tight text-slate-900 tracking-tight">
                Nanded <span className="text-brand-600">Phone Buyer</span>
              </div>
              <div className="text-[11px] font-medium text-slate-500">Instant Cash for Old Phones</div>
            </div>
          </button>

          {/* Nanded Locality Selector */}
          <div className="relative hidden lg:block">
            <button
              onClick={() => setLocDropdown((o) => !o)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-brand-50 border border-brand-200 text-brand-900 text-xs font-semibold hover:bg-brand-100 transition"
            >
              <MapPin className="w-3.5 h-3.5 text-brand-600" />
              <span>{selectedLocality.name} ({selectedLocality.pincode})</span>
              <ChevronDown className="w-3.5 h-3.5 text-brand-600" />
            </button>

            {locDropdown && (
              <div className="absolute left-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 z-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Nanded Service Zones
                  </span>
                  <button
                    onClick={() => setLocDropdown(false)}
                    className="text-xs text-slate-400 hover:text-slate-700"
                  >
                    Close
                  </button>
                </div>

                <form onSubmit={handlePinCheck} className="flex gap-1.5 mb-3">
                  <input
                    type="text"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="Check Nanded PIN (e.g. 431601)"
                    className="flex-1 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-brand-500"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                  >
                    Check
                  </button>
                </form>

                {pinResult && (
                  <div
                    className={`mb-3 p-2 rounded-lg text-xs flex items-start gap-1.5 ${
                      pinResult.serviceable ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {pinResult.serviceable ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{pinResult.message}</span>
                  </div>
                )}

                <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
                  {catalog.localities.map((loc) => (
                    <button
                      key={loc.id}
                      onClick={() => {
                        setSelectedLocality(loc);
                        setLocDropdown(false);
                      }}
                      className={`w-full py-2 px-2 text-left rounded-lg hover:bg-slate-50 flex items-center justify-between text-xs ${
                        selectedLocality.id === loc.id ? 'bg-brand-50/70 font-semibold text-brand-800' : 'text-slate-700'
                      }`}
                    >
                      <span>{loc.name}</span>
                      <span className="text-[11px] text-slate-400">{loc.pincode} • {loc.pickupEta}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative flex-1 max-w-md order-3 md:order-2 w-full md:w-auto">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search iPhone 15, Galaxy S24, OnePlus 12, Redmi..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-100 border border-transparent focus:bg-white focus:border-brand-500 text-sm focus:outline-none transition"
            />
          </div>

          {searchFocused && searchTerm.trim() && (
            <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50">
              {searchResults.length === 0 ? (
                <div className="p-4 text-sm text-slate-500 text-center">
                  No matching phone found. Try another model or brand!
                </div>
              ) : (
                <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                  {searchResults.map((m) => (
                    <button
                      key={m.id}
                      onMouseDown={() => {
                        setSearchTerm('');
                        navigate('evaluate', { modelId: m.id });
                      }}
                      className="w-full px-4 py-2.5 text-left hover:bg-brand-50 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <PhoneIllustration
                          modelId={m.id}
                          brandId={m.brandId}
                          modelName={m.name}
                          series={m.series}
                          imageUrl={m.imageUrl}
                          size="sm"
                        />
                        <div>
                          <div className="text-sm font-semibold text-slate-900">{m.name}</div>
                          <div className="text-xs text-slate-500">
                            {m.series} • {m.variants.map((v) => v.label).join(', ')}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-100 text-brand-800 shrink-0">
                        Check Value →
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Nav Actions */}
        <div className="flex items-center gap-2 order-2 md:order-3">
          <button
            onClick={() => navigate('brands')}
            className={`px-3 py-2 rounded-xl text-sm font-semibold transition ${
              route === 'brands' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Brands
          </button>

          <button
            onClick={() => navigate('orders')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition ${
              route === 'orders' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Package className="w-4 h-4" />
            <span className="hidden sm:inline">My Orders</span>
          </button>

          {user?.role === 'admin' && (
            <button
              onClick={() => navigate('admin')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition ${
                route === 'admin'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Owner Hub</span>
            </button>
          )}

          {user ? (
            <div className="flex items-center gap-2 pl-1">
              <button
                onClick={() => navigate(user.role === 'admin' ? 'admin' : 'orders')}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 transition text-left"
              >
                <div className="w-7 h-7 rounded-lg teal-pill-gradient text-white flex items-center justify-center text-xs font-bold">
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="hidden sm:block leading-tight">
                  <div className="text-xs font-bold text-slate-900">{user.name.split(' ')[0]}</div>
                  <div className="text-[10px] font-mono text-brand-700 font-semibold">{user.id}</div>
                </div>
              </button>
              <button
                onClick={logout}
                title="Logout"
                className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => openAuthModal('Login to reveal exact prices & track orders in Nanded.')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl teal-pill-gradient text-white text-sm font-bold shadow-sm hover:opacity-95 transition"
            >
              <User className="w-4 h-4" />
              <span>Login</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
