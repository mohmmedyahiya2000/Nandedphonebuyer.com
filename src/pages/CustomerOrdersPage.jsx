import React, { useCallback, useEffect, useState } from 'react';
import {
  Package,
  MapPin,
  Clock,
  CheckCircle2,
  UserCheck,
  Receipt,
  XCircle,
  Bookmark,
  Trash2,
  RefreshCw,
  AlertTriangle,
  Lock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest, formatDateTime, formatINR } from '../utils/api';
import ReceiptModal from '../components/ReceiptModal';
import { PhoneIllustration } from '../components/BrandPhoneArt';

const STAGES = [
  'Order Placed',
  'Pickup Scheduled',
  'Agent Assigned',
  'Device Inspected',
  'Payment Sent',
  'Completed',
];

function getStatusBadge(status) {
  switch (status) {
    case 'Completed':
    case 'Payment Sent':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Cancelled':
      return 'bg-rose-100 text-rose-800 border-rose-200';
    case 'Price Revised':
      return 'bg-amber-100 text-amber-900 border-amber-300';
    case 'Agent Assigned':
    case 'Out for Pickup':
    case 'Device Inspected':
      return 'bg-sky-100 text-sky-800 border-sky-200';
    default:
      return 'bg-brand-50 text-brand-800 border-brand-200';
  }
}

function getStageIndex(status) {
  if (status === 'Out for Pickup') return 2;
  if (status === 'Price Revised') return 3;
  const idx = STAGES.indexOf(status);
  return idx >= 0 ? idx : 0;
}

export default function CustomerOrdersPage({ highlightOrderId, navigate }) {
  const { user, openAuthModal, showToast } = useApp();
  const [tab, setTab] = useState('orders'); // 'orders' | 'quotes'
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({ customer: null, orders: [], savedQuotes: [] });
  const [receiptOrder, setReceiptOrder] = useState(null);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await apiRequest('/api/customer/dashboard');
      setData(res);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleCancelOrder(orderId) {
    try {
      await apiRequest(`/api/orders/${orderId}/cancel`, {
        method: 'POST',
        body: { reason: 'Cancelled by customer' },
      });
      showToast(`Order ${orderId} cancelled.`);
      loadDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handlePriceResponse(orderId, accept) {
    try {
      await apiRequest(`/api/orders/${orderId}/respond-price`, {
        method: 'POST',
        body: { accept },
      });
      showToast(accept ? 'Revised offer accepted! Proceeding to payout.' : 'Revised offer declined.');
      loadDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDeleteQuote(quoteId) {
    try {
      await apiRequest(`/api/customer/quotes/${quoteId}`, { method: 'DELETE' });
      showToast('Saved quote removed.');
      loadDashboard();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-16 h-16 rounded-3xl teal-pill-gradient text-white flex items-center justify-center mx-auto shadow-glow">
          <Lock className="w-8 h-8" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900">
          Login to View Your Orders & Customer ID
        </h1>
        <p className="text-sm text-slate-600">
          Every phone sell request is saved under your unique Nanded Customer ID (<code className="font-mono">CUST-ND-XXXX</code>) with real-time pickup status tracking.
        </p>
        <button
          onClick={() => openAuthModal('Login to access your Nanded Phone Buyer orders & saved quotes.')}
          className="px-7 py-3 rounded-2xl teal-pill-gradient text-white font-bold text-sm shadow-sm"
        >
          Login / Verify Mobile
        </button>
      </div>
    );
  }

  const totalEarned = data.orders
    .filter((o) => o.status === 'Completed' || o.status === 'Payment Sent')
    .reduce((sum, o) => sum + Number(o.finalPrice || 0), 0);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Customer Profile Header */}
      <div className="cashify-gradient rounded-3xl p-6 sm:p-8 text-white flex flex-wrap items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-brand-200 text-xs font-mono font-bold mb-2">
            Customer ID: {user.id}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">{user.name}</h1>
          <p className="text-xs sm:text-sm text-teal-100 mt-1">
            +91 {user.phone} • {user.locality || 'Nanded'} ({user.pincode || '431601'})
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="bg-white/10 rounded-2xl px-4 py-3 border border-white/15">
            <div className="text-[11px] text-teal-200">Total Orders</div>
            <div className="font-display text-2xl font-extrabold">{data.orders.length}</div>
          </div>
          <div className="bg-white/10 rounded-2xl px-4 py-3 border border-white/15">
            <div className="text-[11px] text-teal-200">Cash Earned</div>
            <div className="font-display text-2xl font-extrabold text-brand-300">{formatINR(totalEarned)}</div>
          </div>
          <button
            onClick={loadDashboard}
            className="bg-white/10 hover:bg-white/20 rounded-2xl px-4 py-3 border border-white/15 flex items-center gap-2 text-xs font-bold"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Status
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-slate-200">
          <button
            onClick={() => setTab('orders')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
              tab === 'orders' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Package className="w-4 h-4" /> My Sell Orders ({data.orders.length})
          </button>
          <button
            onClick={() => setTab('quotes')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
              tab === 'quotes' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Bookmark className="w-4 h-4" /> Saved 7-Day Quotes ({data.savedQuotes.length})
          </button>
        </div>

        <button
          onClick={() => navigate('brands')}
          className="px-4 py-2.5 rounded-xl teal-pill-gradient text-white text-xs font-bold"
        >
          + Sell Another Phone
        </button>
      </div>

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <div className="space-y-5">
          {data.orders.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
              <Package className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-900">No sell orders yet</h3>
              <p className="text-sm text-slate-500">Evaluate your phone and book a free pickup in Nanded!</p>
            </div>
          ) : (
            data.orders.map((order) => {
              const stageIdx = getStageIndex(order.status);
              const isHighlighted = highlightOrderId === order.id;

              return (
                <div
                  key={order.id}
                  className={`bg-white rounded-3xl border p-6 shadow-card space-y-5 ${
                    isHighlighted ? 'border-brand-500 ring-2 ring-brand-400/30' : 'border-slate-200'
                  }`}
                >
                  {/* Order Top Row */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div className="flex items-start gap-4">
                      <div className="hidden sm:block border border-slate-100 rounded-2xl p-1 bg-white shrink-0">
                        <PhoneIllustration
                          modelId={order.modelId}
                          brandId={order.brandId}
                          modelName={order.modelName}
                          size="sm"
                        />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-extrabold text-sm text-slate-900">{order.id}</span>
                          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadge(order.status)}`}>
                            {order.status}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">ID: {order.customerId}</span>
                        </div>
                        <h3 className="font-display text-lg font-extrabold text-slate-900 mt-1.5">
                          {order.modelName}{' '}
                          <span className="text-sm font-semibold text-slate-500">({order.variantLabel})</span>
                        </h3>
                        <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-3">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-brand-600" /> {order.pickup?.localityName} ({order.pickup?.pincode})
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-brand-600" /> {order.pickup?.date} • {order.pickup?.slot}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs text-slate-400">
                        {order.finalPrice !== order.quotedPrice ? 'Revised Inspection Offer' : 'Guaranteed Payout'}
                      </div>
                      <div className="font-display text-2xl font-extrabold text-brand-700">
                        {formatINR(order.finalPrice)}
                      </div>
                      {order.finalPrice !== order.quotedPrice && (
                        <div className="text-[11px] text-slate-400 line-through">
                          Initial: {formatINR(order.quotedPrice)}
                        </div>
                      )}
                      <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
                        {order.payment?.mode} • {order.payment?.status}
                      </div>
                    </div>
                  </div>

                  {/* Price Revised Customer Action Banner */}
                  {order.status === 'Price Revised' && (
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-start gap-2.5 text-amber-900 text-xs">
                        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold text-sm">Inspection Price Adjustment Proposed</div>
                          <p className="mt-0.5">
                            After physical QC, the admin updated the offer to <strong>{formatINR(order.finalPrice)}</strong>.
                            {order.adminNotes && ` Note: ${order.adminNotes}`}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handlePriceResponse(order.id, true)}
                          className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                        >
                          Accept {formatINR(order.finalPrice)}
                        </button>
                        <button
                          onClick={() => handlePriceResponse(order.id, false)}
                          className="px-4 py-2 rounded-xl bg-white border border-rose-300 text-rose-700 text-xs font-bold hover:bg-rose-50"
                        >
                          Decline & Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Progress Tracker */}
                  {order.status !== 'Cancelled' && (
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
                      {STAGES.map((stage, idx) => {
                        const done = idx <= stageIdx;
                        return (
                          <div key={stage} className="text-center">
                            <div
                              className={`h-1.5 rounded-full mb-1.5 ${
                                done ? 'teal-pill-gradient' : 'bg-slate-200'
                              }`}
                            />
                            <div className={`text-[10px] font-bold ${done ? 'text-slate-900' : 'text-slate-400'}`}>
                              {stage}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Agent + Payment UTR + Timeline */}
                  <div className="grid md:grid-cols-2 gap-4 bg-slate-50 rounded-2xl p-4 text-xs">
                    <div className="space-y-2">
                      <div className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                        Pickup & Payment Info
                      </div>
                      <div className="text-slate-600">
                        <strong>Address:</strong> {order.pickup?.addressLine}
                        {order.pickup?.landmark ? ` (${order.pickup.landmark})` : ''}
                      </div>
                      {order.assignedAgent ? (
                        <div className="flex items-center gap-1.5 text-sky-800 font-semibold">
                          <UserCheck className="w-4 h-4" />
                          Agent: {order.assignedAgent.name} (+91 {order.assignedAgent.phone})
                        </div>
                      ) : (
                        <div className="text-slate-500">Pickup agent will be assigned shortly by Nanded Hub.</div>
                      )}
                      {order.payment?.utrRef && (
                        <div className="text-emerald-700 font-mono font-bold">
                          Paid UTR Ref: {order.payment.utrRef}
                        </div>
                      )}
                      {order.adminNotes && (
                        <div className="text-slate-600">
                          <strong>Hub Note:</strong> {order.adminNotes}
                        </div>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                        Live Status Updates
                      </div>
                      <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1">
                        {[...(order.timeline || [])].reverse().map((ev, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-[11px]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-bold text-slate-900">{ev.status}</span> —{' '}
                              <span className="text-slate-600">{ev.note}</span>
                              <div className="text-[10px] text-slate-400">{formatDateTime(ev.timestamp)}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    <button
                      onClick={() => setReceiptOrder(order)}
                      className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
                    >
                      <Receipt className="w-3.5 h-3.5" /> View / Print Receipt
                    </button>

                    {!['Completed', 'Payment Sent', 'Cancelled'].includes(order.status) && (
                      <button
                        onClick={() => handleCancelOrder(order.id)}
                        className="px-4 py-2 rounded-xl border border-rose-200 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* SAVED QUOTES TAB */}
      {tab === 'quotes' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {data.savedQuotes.length === 0 ? (
            <div className="sm:col-span-2 lg:col-span-3 bg-white rounded-3xl border border-slate-200 p-12 text-center text-slate-500 text-sm">
              No saved quotes yet. Evaluate any phone and click &ldquo;Save Quote for Later&rdquo;.
            </div>
          ) : (
            data.savedQuotes.map((q) => (
              <div key={q.id} className="bg-white rounded-3xl border border-slate-200 p-5 shadow-card flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                    <span>{q.id}</span>
                    <span>Valid 7 Days</span>
                  </div>
                  <h3 className="font-bold text-base text-slate-900 mt-1">{q.modelName}</h3>
                  <p className="text-xs text-slate-500">{q.variantLabel}</p>
                  <div className="font-display text-2xl font-extrabold text-brand-700 mt-3">
                    {formatINR(q.quotedPrice)}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      navigate('evaluate', {
                        modelId: q.modelId,
                        initialVariant: q.variantLabel,
                        initialCondition: q.condition,
                      })
                    }
                    className="flex-1 py-2.5 rounded-xl teal-pill-gradient text-white text-xs font-bold"
                  >
                    Sell This Phone
                  </button>
                  <button
                    onClick={() => handleDeleteQuote(q.id)}
                    className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <ReceiptModal order={receiptOrder} onClose={() => setReceiptOrder(null)} />
    </div>
  );
}
