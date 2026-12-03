import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  Wallet,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { apiRequest, formatINR } from '../utils/api';

const TIME_SLOTS = ['10:00 AM – 01:00 PM', '01:00 PM – 04:00 PM', '04:00 PM – 07:00 PM'];

export default function CheckoutPickupPage({ checkoutState, navigate }) {
  const { catalog, user, selectedLocality, openAuthModal, showToast } = useApp();

  const model = useMemo(
    () => catalog.models.find((m) => m.id === checkoutState?.modelId),
    [catalog.models, checkoutState]
  );

  const todayStr = new Date().toISOString().slice(0, 10);
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [alternatePhone, setAlternatePhone] = useState('');
  const [localityId, setLocalityId] = useState(selectedLocality?.id || catalog.localities[0]?.id || 'vazirabad');
  const [pincode, setPincode] = useState(selectedLocality?.pincode || '431601');
  const [addressLine, setAddressLine] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pickupDate, setPickupDate] = useState(todayStr);
  const [pickupSlot, setPickupSlot] = useState(TIME_SLOTS[1]);
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [upiId, setUpiId] = useState('');
  const [bankDetails, setBankDetails] = useState('');
  const [imei, setImei] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!checkoutState || !model) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14 text-center space-y-4">
        <p className="text-slate-600">No active phone quote selected for pickup.</p>
        <button
          onClick={() => navigate('brands')}
          className="px-5 py-2.5 rounded-xl teal-pill-gradient text-white text-sm font-bold"
        >
          Choose a Phone to Sell
        </button>
      </div>
    );
  }

  const isNandedPinValid = catalog.validPincodes.includes(pincode.trim());
  const activeLocality = catalog.localities.find((l) => l.id === localityId);

  function handleLocalityChange(newId) {
    setLocalityId(newId);
    const found = catalog.localities.find((l) => l.id === newId);
    if (found) setPincode(found.pincode);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!user) {
      openAuthModal('Please login to save this sell order to your Customer ID.');
      return;
    }
    if (!isNandedPinValid) {
      setError(`PIN code ${pincode} is outside Nanded. We currently pick up inside Nanded only (431601–431606).`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/api/orders', {
        method: 'POST',
        body: {
          modelId: model.id,
          variantLabel: checkoutState.variantLabel,
          condition: checkoutState.condition,
          promoCode: checkoutState.promoCode,
          customerName,
          customerPhone,
          alternatePhone,
          imei,
          pickup: {
            localityId,
            localityName: activeLocality?.name || 'Nanded City',
            pincode,
            addressLine,
            landmark,
            date: pickupDate,
            slot: pickupSlot,
          },
          payment: {
            mode: paymentMode,
            upiId,
            bankDetails,
          },
        },
      });
      showToast(`Order ${res.order.id} booked under ${user.id}!`);
      navigate('orders', { highlightOrderId: res.order.id });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate('evaluate', { modelId: model.id })}
        className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Quote
      </button>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-7">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-50 text-brand-800 text-xs font-bold mb-2">
              <MapPin className="w-3.5 h-3.5" /> Nanded Doorstep Pickup Only
            </span>
            <h1 className="font-display text-2xl font-extrabold text-slate-900">
              Schedule Free Pickup in Nanded
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              This order will be saved to your Customer ID <strong className="font-mono text-slate-800">{user?.id}</strong> so you can track every status update.
            </p>
          </div>

          {error && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-500">1. Seller Contact Details</h3>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Alternate Number (Optional)</label>
                <input
                  type="tel"
                  maxLength={10}
                  value={alternatePhone}
                  onChange={(e) => setAlternatePhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="Optional backup no."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          {/* Nanded Address */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-500">2. Nanded Pickup Address</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nanded Area / Locality *</label>
                <select
                  value={localityId}
                  onChange={(e) => handleLocalityChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-brand-500"
                >
                  {catalog.localities.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name} ({loc.pincode}) — {loc.pickupEta}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nanded PIN Code *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none ${
                    isNandedPinValid ? 'border-emerald-400 bg-emerald-50/40' : 'border-rose-400 bg-rose-50/40'
                  }`}
                />
                <p className={`text-[11px] mt-1 font-medium ${isNandedPinValid ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {isNandedPinValid
                    ? '✓ Verified Nanded serviceable PIN code'
                    : '✗ Outside Nanded! Only 431601–431606 supported.'}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                House / Flat / Shop No. & Street Name *
              </label>
              <input
                type="text"
                required
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                placeholder="e.g. Flat 302, Balaji Pride, Near Science College Road"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nearby Landmark</label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="e.g. Opp. Gurudwara Gate / Near Bus Stand"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Device IMEI Number (Optional, speeds up QC)
                </label>
                <input
                  type="text"
                  maxLength={15}
                  value={imei}
                  onChange={(e) => setImei(e.target.value.replace(/\D/g, ''))}
                  placeholder="Dial *#06# to view 15-digit IMEI"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          {/* Date & Slot */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-500">3. Pickup Date & Time Slot</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-brand-600" /> Select Date *
                </label>
                <input
                  type="date"
                  required
                  min={todayStr}
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                />
                <div className="flex gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => setPickupDate(todayStr)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                      pickupDate === todayStr ? 'bg-brand-600 text-white border-brand-600' : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => setPickupDate(tomorrowStr)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                      pickupDate === tomorrowStr ? 'bg-brand-600 text-white border-brand-600' : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    Tomorrow
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-brand-600" /> Preferred Time Slot *
                </label>
                <div className="space-y-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setPickupSlot(slot)}
                      className={`w-full px-3.5 py-2 rounded-xl border text-xs font-bold text-left transition ${
                        pickupSlot === slot
                          ? 'border-brand-500 bg-brand-50 text-brand-900'
                          : 'border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Payout Method */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-brand-600" /> 4. Instant Payout Preference
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'UPI', label: 'Instant UPI', sub: 'GPay / PhonePe / Paytm' },
                { id: 'IMPS', label: 'Bank IMPS', sub: 'Direct A/C Transfer' },
                { id: 'CASH', label: 'Cash on Spot', sub: 'Hand-to-hand in Nanded' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMode(m.id)}
                  className={`p-3 rounded-2xl border text-left transition ${
                    paymentMode === m.id
                      ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-400/30'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="font-bold text-xs sm:text-sm text-slate-900">{m.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{m.sub}</div>
                </button>
              ))}
            </div>

            {paymentMode === 'UPI' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">UPI ID (Optional, can share at pickup)</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. name@okaxis or 9823012345@ybl"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>
            )}

            {paymentMode === 'IMPS' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Bank Account Holder & Bank Name</label>
                <input
                  type="text"
                  value={bankDetails}
                  onChange={(e) => setBankDetails(e.target.value)}
                  placeholder="e.g. SBI Nanded Branch (Account verified at pickup)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || !isNandedPinValid}
            className="w-full py-4 rounded-2xl teal-pill-gradient text-white font-extrabold text-base shadow-glow hover:opacity-95 disabled:opacity-50 transition"
          >
            {submitting
              ? 'Booking Nanded Pickup...'
              : `Confirm Sell Order (${formatINR(checkoutState.quoteData.finalPrice)})`}
          </button>
        </form>

        {/* Right Summary Card */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-5 lg:sticky lg:top-24">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-base text-slate-900">{model.name}</div>
              <div className="text-xs text-slate-500">{checkoutState.variantLabel}</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl cashify-gradient text-white">
            <div className="text-xs text-teal-200">Locked Nanded Offer</div>
            <div className="font-display text-3xl font-extrabold mt-0.5">
              {formatINR(checkoutState.quoteData.finalPrice)}
            </div>
            <div className="text-[11px] text-teal-100 mt-1 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-300" /> Free Doorstep Pickup in Nanded
            </div>
          </div>

          <div className="space-y-2 text-xs text-slate-600">
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
              <span>Keep 1 Govt Photo ID ready during pickup for secure ownership handover.</span>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
              <span>Please remove Google/iCloud lock before final handover (our agent can help).</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
