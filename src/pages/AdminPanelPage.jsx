import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Package,
  Smartphone,
  Users,
  Tag,
  Shield,
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  RefreshCw,
  MapPin,
  CheckCircle2,
  KeyRound,
  MessageSquareCode,
  Send,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest, formatDateTime, formatINR } from '../utils/api';

const ORDER_STATUSES = [
  'Order Placed',
  'Pickup Scheduled',
  'Agent Assigned',
  'Out for Pickup',
  'Device Inspected',
  'Price Revised',
  'Payment Sent',
  'Completed',
  'Cancelled',
];

const PRESET_AGENTS = [
  { name: 'Amol Jadhav', phone: '9765411223' },
  { name: 'Rohan Shinde', phone: '9890233445' },
  { name: 'Ganesh Pawar', phone: '9423788990' },
];

export default function AdminPanelPage() {
  const { user, completeLogin, refreshCatalog, showToast } = useApp();
  const [adminTab, setAdminTab] = useState('overview'); // 'overview' | 'orders' | 'catalog' | 'customers'
  const [loading, setLoading] = useState(false);
  const [overview, setOverview] = useState(null);

  // Admin Login Form
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  // Change password state
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });

  // Orders filter & edit modal
  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingOrder, setEditingOrder] = useState(null);
  const [editForm, setEditForm] = useState({});

  // Catalog states
  const [modelSearch, setModelSearch] = useState('');
  const [newBrandName, setNewBrandName] = useState('');
  const [newBrandTagline, setNewBrandTagline] = useState('');
  const [newModel, setNewModel] = useState({
    brandId: 'apple',
    name: '',
    series: '',
    popular: true,
    variantsText: '128 GB:25000, 256 GB:28000',
  });
  const [editingModel, setEditingModel] = useState(null);
  const [editingVariantsText, setEditingVariantsText] = useState('');

  // Promo form
  const [newPromo, setNewPromo] = useState({
    code: '',
    title: '',
    description: '',
    bonusAmount: 300,
    minValue: 10000,
  });

  // OTP Setup state
  const [otpConfigForm, setOtpConfigForm] = useState(null);
  const [testOtpPhone, setTestOtpPhone] = useState('');
  const [testOtpEmail, setTestOtpEmail] = useState('');
  const [testOtpResult, setTestOtpResult] = useState(null);

  const isAdmin = user?.role === 'admin';

  const loadOverview = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const res = await apiRequest('/api/admin/overview');
      setOverview(res);
      if (res.otpConfig) {
        setOtpConfigForm(res.otpConfig);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, showToast]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function handleAdminLogin(e) {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { identifier: loginId, password: loginPass },
      });
      if (res.user.role !== 'admin') {
        setLoginError('This account is a customer account, not an admin.');
        return;
      }
      completeLogin(res.token, res.user);
    } catch (err) {
      setLoginError(err.message);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/change-password', { method: 'POST', body: pwForm });
      setPwForm({ currentPassword: '', newPassword: '' });
      showToast('Owner password updated!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleSaveOtpConfig(e) {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/admin/otp-config', {
        method: 'PUT',
        body: otpConfigForm,
      });
      setOtpConfigForm(res.otpConfig);
      showToast('OTP setup saved!');
      loadOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleSendTestOtp(e) {
    e.preventDefault();
    setTestOtpResult(null);
    try {
      const res = await apiRequest('/api/admin/otp-test', {
        method: 'POST',
        body: otpConfigForm?.mode === 'email' ? { email: testOtpEmail } : { phone: testOtpPhone },
      });
      setTestOtpResult({ ok: true, message: res.message });
      showToast('Live Test OTP sent!');
    } catch (err) {
      setTestOtpResult({ ok: false, message: err.message });
    }
  }

  function openOrderEditor(order) {
    setEditingOrder(order);
    setEditForm({
      status: order.status,
      agentName: order.assignedAgent?.name || '',
      agentPhone: order.assignedAgent?.phone || '',
      finalPrice: order.finalPrice,
      paymentStatus: order.payment?.status || 'Pending',
      utrRef: order.payment?.utrRef || '',
      adminNotes: order.adminNotes || '',
      note: '',
    });
  }

  async function saveOrderChanges(e) {
    e.preventDefault();
    try {
      await apiRequest(`/api/admin/orders/${editingOrder.id}`, {
        method: 'PATCH',
        body: editForm,
      });
      showToast(`Order ${editingOrder.id} updated!`);
      setEditingOrder(null);
      loadOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleAddBrand(e) {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/brands', {
        method: 'POST',
        body: { name: newBrandName, tagline: newBrandTagline, popular: true },
      });
      setNewBrandName('');
      setNewBrandTagline('');
      showToast('Brand added!');
      await refreshCatalog();
      loadOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function parseVariants(str) {
    return str
      .split(',')
      .map((part) => {
        const [label, price] = part.split(':').map((s) => s.trim());
        return label && Number(price) > 0 ? { label, basePrice: Number(price) } : null;
      })
      .filter(Boolean);
  }

  async function handleAddModel(e) {
    e.preventDefault();
    const variants = parseVariants(newModel.variantsText);
    if (variants.length === 0) {
      showToast('Use format: 128 GB:25000, 256 GB:28000', 'error');
      return;
    }
    try {
      await apiRequest('/api/admin/models', {
        method: 'POST',
        body: {
          brandId: newModel.brandId,
          name: newModel.name,
          series: newModel.series,
          popular: newModel.popular,
          variants,
        },
      });
      setNewModel((m) => ({ ...m, name: '', series: '' }));
      showToast('Phone model added to live catalog!');
      await refreshCatalog();
      loadOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleUpdateModel(e) {
    e.preventDefault();
    const variants = parseVariants(editingVariantsText);
    if (variants.length === 0) {
      showToast('Invalid variant format.', 'error');
      return;
    }
    try {
      await apiRequest(`/api/admin/models/${editingModel.id}`, {
        method: 'PATCH',
        body: { variants, popular: editingModel.popular },
      });
      setEditingModel(null);
      showToast('Model pricing updated!');
      await refreshCatalog();
      loadOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDeleteModel(modelId) {
    try {
      await apiRequest(`/api/admin/models/${modelId}`, { method: 'DELETE' });
      showToast('Model deleted.');
      await refreshCatalog();
      loadOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleAddPromo(e) {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/promos', { method: 'POST', body: newPromo });
      setNewPromo({ code: '', title: '', description: '', bonusAmount: 300, minValue: 10000 });
      showToast('Promo code created!');
      await refreshCatalog();
      loadOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleTogglePromo(code) {
    try {
      await apiRequest(`/api/admin/promos/${code}`, { method: 'PATCH' });
      await refreshCatalog();
      loadOverview();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  const filteredOrders = useMemo(() => {
    if (!overview) return [];
    const q = orderSearch.trim().toLowerCase();
    return overview.orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (q) {
        return (
          o.id.toLowerCase().includes(q) ||
          o.customerId.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.includes(q) ||
          o.modelName.toLowerCase().includes(q) ||
          (o.pickup?.localityName || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [overview, orderSearch, statusFilter]);

  const filteredCatalogModels = useMemo(() => {
    if (!overview) return [];
    const q = modelSearch.trim().toLowerCase();
    return overview.models.filter((m) => !q || m.name.toLowerCase().includes(q) || m.brandId.includes(q));
  }, [overview, modelSearch]);

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          <div className="bg-slate-900 p-6 text-white">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold mb-2">
              <Shield className="w-3.5 h-3.5" /> Nanded Phone Buyer Hub
            </div>
            <h1 className="font-display text-2xl font-extrabold">Admin Panel Login</h1>
            <p className="text-xs text-slate-300 mt-1">
              Manage Nanded sell orders, pickup agents, device pricing, and customers.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="p-6 space-y-4">
            {loginError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {loginError}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Owner Email or Phone</label>
              <input
                type="text"
                required
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="Enter owner email or mobile"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Owner Password</label>
              <input
                type="password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="Enter private password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800"
            >
              Sign In to Private Owner Portal
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-brand-400">
            Nanded Hub Operations Center
          </div>
          <h1 className="font-display text-2xl font-extrabold mt-0.5">Nanded Phone Buyer — Admin Panel</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'orders', label: 'Orders', icon: Package },
            { id: 'catalog', label: 'Brands & Pricing', icon: Smartphone },
            { id: 'customers', label: 'Customers & Promos', icon: Users },
            { id: 'otp', label: 'OTP Setup', icon: MessageSquareCode },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setAdminTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                adminTab === t.id ? 'bg-brand-400 text-slate-950' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <t.icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          ))}
          <button
            onClick={loadOverview}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {!overview ? (
        <div className="p-12 text-center text-slate-500 text-sm">Loading admin data...</div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW */}
          {adminTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Orders', val: overview.stats.totalOrders, sub: `${overview.stats.activeOrdersCount} active pickups` },
                  { label: 'Completed Purchases', val: overview.stats.completedCount, sub: `${overview.stats.cancelledCount} cancelled` },
                  { label: 'Total Paid Out', val: formatINR(overview.stats.totalPayout), sub: `Pipeline: ${formatINR(overview.stats.pipelineValue)}` },
                  { label: 'Catalog & Customers', val: `${overview.stats.totalModels} Models`, sub: `${overview.stats.totalCustomers} Nanded Customers` },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card">
                    <div className="text-xs font-semibold text-slate-500">{kpi.label}</div>
                    <div className="font-display text-2xl font-extrabold text-slate-900 mt-1">{kpi.val}</div>
                    <div className="text-xs text-brand-700 font-medium mt-1">{kpi.sub}</div>
                  </div>
                ))}
              </div>

              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-card">
                  <h3 className="font-bold text-base text-slate-900 mb-4 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-brand-600" /> Orders by Nanded Locality
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(overview.localityBreakdown).map(([loc, count]) => (
                      <div key={loc} className="flex items-center justify-between text-sm">
                        <span className="font-medium text-slate-700">{loc}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-800 font-bold text-xs">
                          {count} order{count > 1 ? 's' : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-card">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-base text-slate-900">Recent Sell Requests</h3>
                    <button
                      onClick={() => setAdminTab('orders')}
                      className="text-xs font-bold text-brand-700 hover:underline"
                    >
                      Manage All →
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {overview.orders.slice(0, 5).map((o) => (
                      <div key={o.id} className="py-3 flex items-center justify-between gap-4">
                        <div>
                          <div className="text-xs font-mono font-bold text-slate-900">
                            {o.id} • <span className="text-brand-700">{o.status}</span>
                          </div>
                          <div className="text-sm font-semibold text-slate-800">{o.modelName}</div>
                          <div className="text-xs text-slate-500">
                            {o.customerName} ({o.pickup?.localityName})
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-sm text-slate-900">{formatINR(o.finalPrice)}</div>
                          <button
                            onClick={() => openOrderEditor(o)}
                            className="text-xs font-bold text-brand-700 hover:underline mt-0.5"
                          >
                            Update →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ORDERS MANAGEMENT */}
          {adminTab === 'orders' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search Order ID, Customer ID, Phone, Model, Nanded Area..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                >
                  <option value="all">All Statuses</option>
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-card overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                    <tr>
                      <th className="py-3.5 px-4">Order & Customer</th>
                      <th className="py-3.5 px-4">Phone & Variant</th>
                      <th className="py-3.5 px-4">Nanded Pickup</th>
                      <th className="py-3.5 px-4">Offer / Final</th>
                      <th className="py-3.5 px-4">Status & Agent</th>
                      <th className="py-3.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50/80">
                        <td className="py-3.5 px-4">
                          <div className="font-mono font-bold text-slate-900">{o.id}</div>
                          <div className="font-semibold text-slate-700">{o.customerName}</div>
                          <div className="text-[11px] text-slate-500">
                            {o.customerId} • +91 {o.customerPhone}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">{o.modelName}</div>
                          <div className="text-slate-500">{o.variantLabel}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-800">
                            {o.pickup?.localityName} ({o.pickup?.pincode})
                          </div>
                          <div className="text-slate-500">
                            {o.pickup?.date} • {o.pickup?.slot}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-extrabold text-sm text-brand-700">{formatINR(o.finalPrice)}</div>
                          <div className="text-[11px] text-slate-500">
                            {o.payment?.mode} ({o.payment?.status})
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 font-bold text-slate-800">
                            {o.status}
                          </span>
                          {o.assignedAgent && (
                            <div className="text-[11px] text-sky-700 font-medium mt-1">
                              Agent: {o.assignedAgent.name}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => openOrderEditor(o)}
                            className="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: BRANDS & MODELS CATALOG */}
          {adminTab === 'catalog' && (
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 space-y-5">
                {/* Add Brand */}
                <form onSubmit={handleAddBrand} className="bg-white rounded-3xl border border-slate-200 p-5 shadow-card space-y-3">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-brand-600" /> Add New Brand
                  </h3>
                  <input
                    type="text"
                    required
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    placeholder="Brand Name (e.g. Sony, Asus)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="text"
                    value={newBrandTagline}
                    onChange={(e) => setNewBrandTagline(e.target.value)}
                    placeholder="Tagline (optional)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold">
                    Add Brand
                  </button>
                </form>

                {/* Add Model */}
                <form onSubmit={handleAddModel} className="bg-white rounded-3xl border border-slate-200 p-5 shadow-card space-y-3">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-brand-600" /> Add New Phone Model
                  </h3>
                  <select
                    value={newModel.brandId}
                    onChange={(e) => setNewModel((m) => ({ ...m, brandId: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {overview.brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={newModel.name}
                    onChange={(e) => setNewModel((m) => ({ ...m, name: e.target.value }))}
                    placeholder="Model Name (e.g. OnePlus 13 5G)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="text"
                    value={newModel.series}
                    onChange={(e) => setNewModel((m) => ({ ...m, series: e.target.value }))}
                    placeholder="Series (e.g. Flagship)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Variants & Base Prices (comma-separated)
                    </label>
                    <input
                      type="text"
                      required
                      value={newModel.variantsText}
                      onChange={(e) => setNewModel((m) => ({ ...m, variantsText: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={newModel.popular}
                      onChange={(e) => setNewModel((m) => ({ ...m, popular: e.target.checked }))}
                    />
                    Mark as Popular Model
                  </label>
                  <button type="submit" className="w-full py-2.5 rounded-xl teal-pill-gradient text-white text-xs font-bold">
                    Add Model to Catalog
                  </button>
                </form>
              </div>

              {/* Models List */}
              <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-5 shadow-card space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-bold text-base text-slate-900">
                    Live Phone Catalog ({filteredCatalogModels.length})
                  </h3>
                  <input
                    type="text"
                    value={modelSearch}
                    onChange={(e) => setModelSearch(e.target.value)}
                    placeholder="Search model or brand..."
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs w-56"
                  />
                </div>

                <div className="max-h-[600px] overflow-y-auto divide-y divide-slate-100">
                  {filteredCatalogModels.map((m) => (
                    <div key={m.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-sm text-slate-900">{m.name}</div>
                        <div className="text-xs text-slate-500">
                          {m.variants.map((v) => `${v.label}: ${formatINR(v.basePrice)}`).join(' • ')}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingModel(m);
                            setEditingVariantsText(m.variants.map((v) => `${v.label}:${v.basePrice}`).join(', '));
                          }}
                          className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                          title="Edit Prices"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteModel(m.id)}
                          className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50"
                          title="Delete Model"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CUSTOMERS & PROMOS */}
          {adminTab === 'customers' && (
            <div className="grid lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-card">
                <h3 className="font-bold text-base text-slate-900 mb-4">
                  Registered Nanded Customers ({overview.customers.length})
                </h3>
                <div className="divide-y divide-slate-100 text-xs">
                  {overview.customers.map((c) => (
                    <div key={c.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="font-mono font-bold text-brand-700">{c.id}</div>
                        <div className="font-bold text-sm text-slate-900">{c.name}</div>
                        <div className="text-slate-500">
                          +91 {c.phone} • {c.locality} ({c.pincode})
                        </div>
                      </div>
                      <div className="text-right text-slate-400">
                        Joined {formatDateTime(c.createdAt)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <form onSubmit={handleAddPromo} className="bg-white rounded-3xl border border-slate-200 p-5 shadow-card space-y-3">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-brand-600" /> Create Nanded Promo Code
                  </h3>
                  <input
                    type="text"
                    required
                    value={newPromo.code}
                    onChange={(e) => setNewPromo((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                    placeholder="Code (e.g. DIWALI500)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                  <input
                    type="text"
                    required
                    value={newPromo.title}
                    onChange={(e) => setNewPromo((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Title"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      required
                      value={newPromo.bonusAmount}
                      onChange={(e) => setNewPromo((p) => ({ ...p, bonusAmount: Number(e.target.value) }))}
                      placeholder="Bonus ₹"
                      className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                    <input
                      type="number"
                      required
                      value={newPromo.minValue}
                      onChange={(e) => setNewPromo((p) => ({ ...p, minValue: Number(e.target.value) }))}
                      placeholder="Min Phone Value ₹"
                      className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <button type="submit" className="w-full py-2.5 rounded-xl teal-pill-gradient text-white text-xs font-bold">
                    Create Promo Code
                  </button>
                </form>

                <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-card space-y-3">
                  <h3 className="font-bold text-sm text-slate-900">Promo Codes</h3>
                  <div className="space-y-2 text-xs">
                    {overview.promoCodes.map((p) => (
                      <div key={p.code} className="p-3 rounded-2xl bg-slate-50 flex items-center justify-between">
                        <div>
                          <div className="font-mono font-bold text-slate-900">{p.code}</div>
                          <div className="text-slate-500">
                            +{formatINR(p.bonusAmount)} on min {formatINR(p.minValue)}
                          </div>
                        </div>
                        <button
                          onClick={() => handleTogglePromo(p.code)}
                          className={`px-2.5 py-1 rounded-lg font-bold ${
                            p.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {p.active ? 'Active' : 'Paused'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleChangePassword} className="bg-white rounded-3xl border border-slate-200 p-5 shadow-card space-y-3">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    <KeyRound className="w-4 h-4 text-brand-600" /> Change Owner Password
                  </h3>
                  <input
                    type="password"
                    required
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))}
                    placeholder="Current password"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))}
                    placeholder="New password (min 6 chars)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold">
                    Update Owner Password
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 5: LIVE OTP SETUP */}
          {adminTab === 'otp' && otpConfigForm && (
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleSaveOtpConfig}
                className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-5"
              >
                <div>
                  <h3 className="font-display text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <MessageSquareCode className="w-5 h-5 text-brand-600" />
                    Real Live OTP Gateway Setup
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Connect your live SMS or Email OTP provider. All OTPs are delivered in real time to customer phones or emails with zero demo bypasses.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">Live OTP Provider</label>
                  <div className="grid sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                    {[
                      { id: 'fast2sms', title: 'Fast2SMS (India)', desc: 'Quick / OTP / DLT SMS' },
                      { id: 'msg91', title: 'MSG91 (India)', desc: 'OTP API v5' },
                      { id: 'twilio', title: 'Twilio SMS', desc: 'Global SMS API' },
                      { id: 'email', title: 'Gmail / SMTP', desc: 'Free Live Email OTP' },
                      { id: 'webhook', title: 'Custom Webhook', desc: 'WhatsApp / Custom API' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setOtpConfigForm((f) => ({ ...f, mode: m.id }))}
                        className={`p-3 rounded-2xl border text-left transition ${
                          otpConfigForm.mode === m.id
                            ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-400/30'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="font-bold text-xs text-slate-900">{m.title}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{m.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {otpConfigForm.mode === 'fast2sms' && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Fast2SMS API Key *</label>
                        <input
                          type="password"
                          value={otpConfigForm.fast2smsApiKey || ''}
                          onChange={(e) => setOtpConfigForm((f) => ({ ...f, fast2smsApiKey: e.target.value }))}
                          placeholder="Paste Fast2SMS Dev API Key"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Fast2SMS Route</label>
                        <select
                          value={otpConfigForm.fast2smsRoute || 'q'}
                          onChange={(e) => setOtpConfigForm((f) => ({ ...f, fast2smsRoute: e.target.value }))}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                        >
                          <option value="q">Quick SMS (q) — Instant, No DLT needed</option>
                          <option value="otp">OTP Route (otp) — Fast2SMS OTP</option>
                          <option value="dlt">DLT Route (dlt) — Registered Sender/Template</option>
                        </select>
                      </div>
                    </div>
                    {otpConfigForm.fast2smsRoute === 'dlt' && (
                      <div className="grid sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={otpConfigForm.fast2smsSenderId || ''}
                          onChange={(e) => setOtpConfigForm((f) => ({ ...f, fast2smsSenderId: e.target.value }))}
                          placeholder="DLT 6-char Sender ID (e.g. NPBBUY)"
                          className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                        />
                        <input
                          type="text"
                          value={otpConfigForm.fast2smsDltTemplateId || ''}
                          onChange={(e) => setOtpConfigForm((f) => ({ ...f, fast2smsDltTemplateId: e.target.value }))}
                          placeholder="DLT Message Template ID"
                          className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                        />
                      </div>
                    )}
                  </div>
                )}

                {otpConfigForm.mode === 'msg91' && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">MSG91 Auth Key *</label>
                      <input
                        type="password"
                        value={otpConfigForm.msg91AuthKey || ''}
                        onChange={(e) => setOtpConfigForm((f) => ({ ...f, msg91AuthKey: e.target.value }))}
                        placeholder="Paste MSG91 authkey"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">MSG91 OTP Template ID *</label>
                      <input
                        type="text"
                        value={otpConfigForm.msg91TemplateId || ''}
                        onChange={(e) => setOtpConfigForm((f) => ({ ...f, msg91TemplateId: e.target.value }))}
                        placeholder="Template ID"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                      />
                    </div>
                  </div>
                )}

                {otpConfigForm.mode === 'twilio' && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Account SID *</label>
                      <input
                        type="text"
                        value={otpConfigForm.twilioSid || ''}
                        onChange={(e) => setOtpConfigForm((f) => ({ ...f, twilioSid: e.target.value }))}
                        placeholder="AC..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Auth Token *</label>
                      <input
                        type="password"
                        value={otpConfigForm.twilioToken || ''}
                        onChange={(e) => setOtpConfigForm((f) => ({ ...f, twilioToken: e.target.value }))}
                        placeholder="Auth Token"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">From Number *</label>
                      <input
                        type="text"
                        value={otpConfigForm.twilioFrom || ''}
                        onChange={(e) => setOtpConfigForm((f) => ({ ...f, twilioFrom: e.target.value }))}
                        placeholder="+1..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                      />
                    </div>
                  </div>
                )}

                {otpConfigForm.mode === 'email' && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">SMTP Host</label>
                        <input
                          type="text"
                          value={otpConfigForm.smtpHost || 'smtp.gmail.com'}
                          onChange={(e) => setOtpConfigForm((f) => ({ ...f, smtpHost: e.target.value }))}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">SMTP Port</label>
                        <input
                          type="number"
                          value={otpConfigForm.smtpPort || 587}
                          onChange={(e) => setOtpConfigForm((f) => ({ ...f, smtpPort: Number(e.target.value) }))}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                        />
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Gmail / SMTP Email *</label>
                        <input
                          type="email"
                          value={otpConfigForm.smtpUser || ''}
                          onChange={(e) => setOtpConfigForm((f) => ({ ...f, smtpUser: e.target.value }))}
                          placeholder="yourbusiness@gmail.com"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Gmail App Password *</label>
                        <input
                          type="password"
                          value={otpConfigForm.smtpPass || ''}
                          onChange={(e) => setOtpConfigForm((f) => ({ ...f, smtpPass: e.target.value }))}
                          placeholder="16-char Google App Password"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {otpConfigForm.mode === 'webhook' && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <label className="block text-xs font-bold text-slate-700">Webhook POST Endpoint URL *</label>
                    <input
                      type="url"
                      value={otpConfigForm.webhookUrl || ''}
                      onChange={(e) => setOtpConfigForm((f) => ({ ...f, webhookUrl: e.target.value }))}
                      placeholder="https://your-gateway.example.com/send-otp"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-mono"
                    />
                  </div>
                )}

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">OTP Digits</label>
                    <select
                      value={otpConfigForm.otpLength}
                      onChange={(e) => setOtpConfigForm((f) => ({ ...f, otpLength: Number(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold"
                    >
                      <option value={6}>6-Digit OTP</option>
                      <option value={4}>4-Digit OTP</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Expiry (Minutes)</label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={otpConfigForm.expiryMinutes}
                      onChange={(e) => setOtpConfigForm((f) => ({ ...f, expiryMinutes: Number(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Resend Cooldown (Sec)</label>
                    <input
                      type="number"
                      min={5}
                      max={180}
                      value={otpConfigForm.resendCooldownSeconds}
                      onChange={(e) =>
                        setOtpConfigForm((f) => ({ ...f, resendCooldownSeconds: Number(e.target.value) }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(otpConfigForm.requireOtpOnSignup)}
                    onChange={(e) => setOtpConfigForm((f) => ({ ...f, requireOtpOnSignup: e.target.checked }))}
                  />
                  Require live OTP verification after New Signup before activating Customer ID
                </label>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">OTP Message Template</label>
                  <input
                    type="text"
                    value={otpConfigForm.smsTemplate || ''}
                    onChange={(e) => setOtpConfigForm((f) => ({ ...f, smsTemplate: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Use {'{{otp}}'} and {'{{minutes}}'} placeholders.</p>
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl teal-pill-gradient text-white font-bold text-sm shadow-sm"
                >
                  Save Live OTP Setup
                </button>
              </form>

              <form
                onSubmit={handleSendTestOtp}
                className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-4"
              >
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <Send className="w-4 h-4 text-brand-600" /> Test Live OTP Delivery
                </h3>
                <p className="text-xs text-slate-500">
                  Save your live provider credentials first, then send a real test OTP to verify delivery.
                </p>
                {otpConfigForm.mode === 'email' ? (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Test Email Address</label>
                    <input
                      type="email"
                      required
                      value={testOtpEmail}
                      onChange={(e) => setTestOtpEmail(e.target.value)}
                      placeholder="your-email@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">10-Digit Test Number</label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={testOtpPhone}
                      onChange={(e) => setTestOtpPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="e.g. 9823012345"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
                >
                  Send Live Test OTP
                </button>
                {testOtpResult && (
                  <div
                    className={`p-3 rounded-xl text-xs font-medium ${
                      testOtpResult.ok
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border border-rose-200 text-rose-700'
                    }`}
                  >
                    {testOtpResult.message}
                  </div>
                )}
              </form>
            </div>
          )}
        </>
      )}

      {/* ORDER EDITOR MODAL */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <div className="font-mono text-xs text-brand-300">{editingOrder.id}</div>
                <h3 className="font-bold text-base">
                  {editingOrder.modelName} ({editingOrder.variantLabel})
                </h3>
              </div>
              <button onClick={() => setEditingOrder(null)} className="p-1.5 rounded-full bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={saveOrderChanges} className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <div>
                  <strong>Customer:</strong> {editingOrder.customerName} ({editingOrder.customerId}) • +91{' '}
                  {editingOrder.customerPhone}
                </div>
                <div>
                  <strong>Nanded Address:</strong> {editingOrder.pickup?.addressLine}, {editingOrder.pickup?.localityName} ({editingOrder.pickup?.pincode})
                </div>
                <div>
                  <strong>Condition:</strong> Screen {editingOrder.condition?.screenCondition}, Body{' '}
                  {editingOrder.condition?.bodyCondition}, Issues: {editingOrder.condition?.issues?.length || 0}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Order Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Final Inspected Price (₹)</label>
                  <input
                    type="number"
                    value={editForm.finalPrice}
                    onChange={(e) => setEditForm((f) => ({ ...f, finalPrice: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Assign Nanded Pickup Executive</label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {PRESET_AGENTS.map((a) => (
                    <button
                      key={a.name}
                      type="button"
                      onClick={() => setEditForm((f) => ({ ...f, agentName: a.name, agentPhone: a.phone }))}
                      className="px-2.5 py-1 rounded-lg bg-brand-50 text-brand-800 border border-brand-200 font-semibold hover:bg-brand-100"
                    >
                      {a.name}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={editForm.agentName}
                    onChange={(e) => setEditForm((f) => ({ ...f, agentName: e.target.value }))}
                    placeholder="Agent Name"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="text"
                    value={editForm.agentPhone}
                    onChange={(e) => setEditForm((f) => ({ ...f, agentPhone: e.target.value }))}
                    placeholder="Agent Phone"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Payment Status</label>
                  <select
                    value={editForm.paymentStatus}
                    onChange={(e) => setEditForm((f) => ({ ...f, paymentStatus: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">UPI / Bank UTR Ref</label>
                  <input
                    type="text"
                    value={editForm.utrRef}
                    onChange={(e) => setEditForm((f) => ({ ...f, utrRef: e.target.value }))}
                    placeholder="e.g. UPI420912345"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Hub Inspection Notes (visible to customer)</label>
                <textarea
                  rows={2}
                  value={editForm.adminNotes}
                  onChange={(e) => setEditForm((f) => ({ ...f, adminNotes: e.target.value }))}
                  placeholder="Optional inspection remark or pickup note..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl teal-pill-gradient text-white font-bold flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" /> Save Order Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODEL PRICING MODAL */}
      {editingModel && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleUpdateModel} className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900">Edit {editingModel.name}</h3>
              <button type="button" onClick={() => setEditingModel(null)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Variants & Base Prices (₹)</label>
              <input
                type="text"
                required
                value={editingVariantsText}
                onChange={(e) => setEditingVariantsText(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={editingModel.popular}
                onChange={(e) => setEditingModel((m) => ({ ...m, popular: e.target.checked }))}
              />
              Popular / Featured Model
            </label>
            <button type="submit" className="w-full py-2.5 rounded-xl teal-pill-gradient text-white text-xs font-bold">
              Update Model
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
