import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  Unlock,
  ShieldCheck,
  Sparkles,
  Tag,
  Bookmark,
  AlertTriangle,
  Truck,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PhoneIllustration } from '../components/BrandPhoneArt';
import { apiRequest, formatINR } from '../utils/api';

const ISSUE_OPTIONS = [
  { key: 'battery_weak', title: 'Battery Drains Fast / < 80%', desc: 'Needs frequent charging or battery service alert' },
  { key: 'back_camera', title: 'Rear Camera Issue', desc: 'Blurry focus, black spot, OIS shake or glass crack' },
  { key: 'front_camera', title: 'Front Camera Issue', desc: 'Selfie lens blurry or not opening' },
  { key: 'biometrics', title: 'Fingerprint / Face ID Faulty', desc: 'Sensor fails to unlock or missing' },
  { key: 'charging_port', title: 'Charging Port Loose / Slow', desc: 'Cable disconnects or fast charge not working' },
  { key: 'speaker_mic', title: 'Speaker / Mic Issue', desc: 'Low volume, crackling sound or call voice drop' },
  { key: 'wifi_bt', title: 'Wi-Fi / Bluetooth / GPS Drop', desc: 'Weak signal or unable to toggle on' },
  { key: 'buttons', title: 'Power / Volume Button Faulty', desc: 'Hard press or button missing' },
];

export default function EvaluatePhonePage({ modelId, initialCondition, initialVariant, navigate }) {
  const { catalog, user, openAuthModal, showToast } = useApp();

  const model = useMemo(
    () => catalog.models.find((m) => m.id === modelId) || catalog.models[0],
    [catalog.models, modelId]
  );

  const [variantLabel, setVariantLabel] = useState(initialVariant || '');
  const [step, setStep] = useState(1); // 1: Variant & Basic, 2: Screen & Body, 3: Issues, 4: Warranty & Accessories, 5: Quote Result (Locked -> Revealed)
  const [condition, setCondition] = useState(
    initialCondition || {
      turnsOn: true,
      callsWork: true,
      touchWorks: true,
      isOriginal: true,
      screenCondition: 'flawless',
      bodyCondition: 'flawless',
      issues: [],
      warranty: 'out_of_warranty',
      hasBox: false,
      hasCharger: false,
      hasBill: false,
    }
  );

  const [promoCode, setPromoCode] = useState('');
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteData, setQuoteData] = useState(null);
  const [quoteSaved, setQuoteSaved] = useState(false);

  useEffect(() => {
    if (model && (!variantLabel || !model.variants.some((v) => v.label === variantLabel))) {
      setVariantLabel(model.variants[0]?.label || '');
    }
  }, [model, variantLabel]);

  if (!model) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-slate-600">Loading phone details...</p>
      </div>
    );
  }

  function toggleIssue(key) {
    setCondition((prev) => {
      const exists = prev.issues.includes(key);
      return {
        ...prev,
        issues: exists ? prev.issues.filter((i) => i !== key) : [...prev.issues, key],
      };
    });
  }

  async function fetchQuote(overrideToken, appliedPromo = promoCode, saveToProfile = false) {
    setQuoteLoading(true);
    try {
      const endpoint = overrideToken || user ? '/api/quote/reveal' : '/api/quote/preview';
      const data = await apiRequest(endpoint, {
        method: 'POST',
        token: overrideToken,
        body: {
          modelId: model.id,
          variantLabel,
          condition,
          promoCode: appliedPromo,
          saveToProfile,
        },
      });
      setQuoteData(data);
      if (saveToProfile && data.savedQuote) {
        setQuoteSaved(true);
        showToast(`Quote saved to your Customer ID (${data.savedQuote.id})!`);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setQuoteLoading(false);
    }
  }

  function handleProceedToQuote() {
    setStep(5);
    fetchQuote(undefined, promoCode, false);
  }

  function handleLoginToReveal() {
    openAuthModal('Verify your mobile number or login to unlock your exact Cashify-style offer price in Nanded.', (_u, token) => {
      fetchQuote(token, promoCode, false);
    });
  }

  function handleApplyPromo(e) {
    e.preventDefault();
    fetchQuote(undefined, promoCode, false);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate('brands', { brandId: model.brandId })}
          className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" /> Back to {model.series}
        </button>
        <div className="text-xs font-semibold text-slate-500">Step {step} of 5</div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden mb-8">
        <div
          className="h-full teal-pill-gradient transition-all duration-300"
          style={{ width: `${(step / 5) * 100}%` }}
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Sticky Device Summary */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-6 shadow-card lg:sticky lg:top-24">
          <div className="py-4 bg-white border border-slate-100 rounded-2xl mb-4">
            <PhoneIllustration
              modelId={model.id}
              brandId={model.brandId}
              modelName={model.name}
              series={model.series}
              imageUrl={model.imageUrl}
              size="lg"
            />
          </div>
          <h2 className="font-display text-xl font-extrabold text-slate-900 text-center">{model.name}</h2>
          <p className="text-xs text-slate-500 text-center mt-1">{model.series}</p>

          <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Selected Variant</span>
              <span className="font-bold text-slate-900">{variantLabel}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Screen</span>
              <span className="font-semibold text-slate-800 capitalize">{condition.screenCondition.replace('_', ' ')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Body</span>
              <span className="font-semibold text-slate-800 capitalize">{condition.bodyCondition.replace('_', ' ')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Reported Issues</span>
              <span className="font-semibold text-slate-800">{condition.issues.length} selected</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Accessories</span>
              <span className="font-semibold text-slate-800">
                {[condition.hasBox && 'Box', condition.hasCharger && 'Charger', condition.hasBill && 'Bill']
                  .filter(Boolean)
                  .join(', ') || 'None'}
              </span>
            </div>
          </div>

          <div className="mt-5 p-3 rounded-2xl bg-brand-50 border border-brand-200 text-xs text-brand-900 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-brand-700 shrink-0 mt-0.5" />
            <span>Free doorstep verification & instant payment across Nanded (431601–431606).</span>
          </div>
        </div>

        {/* Right Interactive Evaluation Wizard */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-card">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-xl font-extrabold text-slate-900">
                  1. Choose Storage Variant & Basic Checks
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Select your phone&apos;s exact RAM/Storage configuration and basic functionality.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Storage / RAM Variant
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {model.variants.map((v) => (
                    <button
                      key={v.label}
                      type="button"
                      onClick={() => setVariantLabel(v.label)}
                      className={`p-3.5 rounded-2xl border text-sm font-bold transition ${
                        variantLabel === v.label
                          ? 'border-brand-500 bg-brand-50 text-brand-900 ring-2 ring-brand-400/30'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                {[
                  { key: 'turnsOn', title: 'Does your phone switch on properly?', sub: 'Device powers on and stays on without bootloops' },
                  { key: 'callsWork', title: 'Are you able to make and receive calls?', sub: 'SIM network, cellular signal & basic calling work' },
                  { key: 'touchWorks', title: 'Is the touchscreen working smoothly?', sub: 'No unresponsive zones or ghost touches' },
                  { key: 'isOriginal', title: 'Is this an original, genuine device with valid IMEI?', sub: 'Not locked, stolen, or counterfeit clone' },
                ].map((q) => (
                  <div
                    key={q.key}
                    className="p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <div className="font-bold text-sm text-slate-900">{q.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{q.sub}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setCondition((c) => ({ ...c, [q.key]: true }))}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                          condition[q.key]
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setCondition((c) => ({ ...c, [q.key]: false }))}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                          !condition[q.key]
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        No
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-4">
                <button
                  onClick={() => {
                    if (!condition.isOriginal || !condition.turnsOn) {
                      handleProceedToQuote();
                    } else {
                      setStep(2);
                    }
                  }}
                  className="px-6 py-3 rounded-xl teal-pill-gradient text-white font-bold text-sm flex items-center gap-2 shadow-sm hover:opacity-95"
                >
                  Next: Screen & Body <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-xl font-extrabold text-slate-900">
                  2. Screen & Physical Body Condition
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Be accurate so our Nanded technician gives you the exact quoted payout without revision.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Screen & Display Condition
                </label>
                <div className="grid sm:grid-cols-2 gap-3">
                  {[
                    { id: 'flawless', title: 'Flawless Screen', desc: 'No scratches, cracks, spots, or tint' },
                    { id: 'minor_scratches', title: 'Minor Scratches', desc: 'Light surface marks visible under light' },
                    { id: 'cracked_glass', title: 'Cracked Front Glass', desc: 'Glass cracked but display & touch work' },
                    { id: 'dead_display', title: 'Lines / Spots / Dead Display', desc: 'Green line, black spot, flicker, or blank' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCondition((c) => ({ ...c, screenCondition: opt.id }))}
                      className={`p-4 rounded-2xl border text-left transition ${
                        condition.screenCondition === opt.id
                          ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-400/30'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="font-bold text-sm text-slate-900">{opt.title}</div>
                      <div className="text-xs text-slate-500 mt-1">{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Body & Back Panel Condition
                </label>
                <div className="grid sm:grid-cols-2 gap-3">
                  {[
                    { id: 'flawless', title: 'Mint / Like New', desc: 'No dents, scuffs, or back panel cracks' },
                    { id: 'minor_wear', title: 'Light Scuffs', desc: 'Normal cover marks or tiny corner wear' },
                    { id: 'heavy_dents', title: 'Heavy Dents / Scratches', desc: 'Deep frame dents or bent chassis' },
                    { id: 'broken_back', title: 'Broken Back Glass', desc: 'Cracked back panel or missing camera glass' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCondition((c) => ({ ...c, bodyCondition: opt.id }))}
                      className={`p-4 rounded-2xl border text-left transition ${
                        condition.bodyCondition === opt.id
                          ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-400/30'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="font-bold text-sm text-slate-900">{opt.title}</div>
                      <div className="text-xs text-slate-500 mt-1">{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <button
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="px-6 py-3 rounded-xl teal-pill-gradient text-white font-bold text-sm flex items-center gap-2 shadow-sm"
                >
                  Next: Functional Issues <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-xl font-extrabold text-slate-900">
                  3. Any Functional or Hardware Issues?
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Select any issue that applies, or leave unselected if everything works perfectly.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {ISSUE_OPTIONS.map((issue) => {
                  const selected = condition.issues.includes(issue.key);
                  return (
                    <button
                      key={issue.key}
                      type="button"
                      onClick={() => toggleIssue(issue.key)}
                      className={`p-4 rounded-2xl border text-left transition flex items-start justify-between gap-3 ${
                        selected
                          ? 'border-rose-400 bg-rose-50/70 ring-2 ring-rose-300/40'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-sm text-slate-900">{issue.title}</div>
                        <div className="text-xs text-slate-500 mt-1">{issue.desc}</div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                          selected ? 'bg-rose-600 border-rose-600 text-white' : 'border-slate-300 bg-white'
                        }`}
                      >
                        {selected && '✓'}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-between pt-4">
                <button
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button
                  onClick={() => setStep(4)}
                  className="px-6 py-3 rounded-xl teal-pill-gradient text-white font-bold text-sm flex items-center gap-2 shadow-sm"
                >
                  Next: Warranty & Box <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-xl font-extrabold text-slate-900">
                  4. Warranty Age & Available Accessories
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Original box, charger, and GST bill increase your payout value!
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Brand Warranty Status
                </label>
                <div className="grid sm:grid-cols-2 gap-3">
                  {[
                    { id: 'under_3m', title: '0–3 Months Old', desc: 'Valid Indian brand warranty (+10% Bonus)' },
                    { id: '3_to_6m', title: '3–6 Months Old', desc: 'Valid Indian brand warranty (+5% Bonus)' },
                    { id: '6_to_11m', title: '6–11 Months Old', desc: 'Valid Indian brand warranty (+2% Bonus)' },
                    { id: 'out_of_warranty', title: 'Out of Warranty (> 11 Months)', desc: 'No remaining brand warranty' },
                  ].map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setCondition((c) => ({ ...c, warranty: w.id }))}
                      className={`p-4 rounded-2xl border text-left transition ${
                        condition.warranty === w.id
                          ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-400/30'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="font-bold text-sm text-slate-900">{w.title}</div>
                      <div className="text-xs text-slate-500 mt-1">{w.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Do you have original accessories? (Select all available)
                </label>
                <div className="grid sm:grid-cols-3 gap-3">
                  {[
                    { key: 'hasBox', title: 'Original Box', desc: 'IMEI matching box' },
                    { key: 'hasCharger', title: 'Original Charger', desc: 'Adapter & cable' },
                    { key: 'hasBill', title: 'Valid GST Bill', desc: 'Purchase invoice' },
                  ].map((acc) => {
                    const active = condition[acc.key];
                    return (
                      <button
                        key={acc.key}
                        type="button"
                        onClick={() => setCondition((c) => ({ ...c, [acc.key]: !c[acc.key] }))}
                        className={`p-4 rounded-2xl border text-left transition ${
                          active
                            ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-400/30'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-slate-900">{acc.title}</span>
                          <span className="text-xs font-bold text-emerald-700">{active ? '✓ Added' : '+ Bonus'}</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1">{acc.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <button
                  onClick={() => setStep(3)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button
                  onClick={handleProceedToQuote}
                  className="px-6 py-3 rounded-xl teal-pill-gradient text-white font-bold text-sm flex items-center gap-2 shadow-glow hover:opacity-95"
                >
                  <Sparkles className="w-4 h-4" /> Calculate My Exact Price
                </button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              {quoteLoading && (
                <div className="py-12 text-center text-slate-500 text-sm">Calculating your Nanded offer price...</div>
              )}

              {!quoteLoading && quoteData && !quoteData.eligible && (
                <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-center space-y-3">
                  <AlertTriangle className="w-10 h-10 text-rose-600 mx-auto" />
                  <h3 className="font-display text-lg font-bold text-rose-900">Device Not Eligible</h3>
                  <p className="text-sm text-rose-700">{quoteData.reason}</p>
                  <button
                    onClick={() => setStep(1)}
                    className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
                  >
                    Review Answers
                  </button>
                </div>
              )}

              {/* LOGIN-TO-REVEAL PRICE GATE (Cashify Style!) */}
              {!quoteLoading && quoteData && quoteData.eligible && quoteData.locked && (
                <div className="rounded-3xl border-2 border-dashed border-brand-400 bg-gradient-to-br from-brand-50 via-white to-slate-50 p-6 sm:p-8 text-center space-y-5">
                  <div className="w-14 h-14 rounded-2xl teal-pill-gradient text-white flex items-center justify-center mx-auto shadow-glow">
                    <Lock className="w-7 h-7" />
                  </div>

                  <div>
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Evaluation Complete
                    </span>
                    <h3 className="font-display text-2xl font-extrabold text-slate-900 mt-3">
                      Your Exact Offer Price Is Ready!
                    </h3>
                    <p className="text-sm text-slate-600 max-w-md mx-auto mt-1">
                      Just like Cashify, verify your mobile number or login to unlock your guaranteed Nanded price for{' '}
                      <strong>{model.name} ({variantLabel})</strong>.
                    </p>
                  </div>

                  {/* Blurred locked price preview */}
                  <div className="max-w-xs mx-auto bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-400 uppercase">Locked Offer Value</div>
                    <div className="font-display text-4xl font-extrabold text-slate-900 tracking-wider blur-sm select-none my-2">
                      ₹ ??,???
                    </div>
                    <div className="text-[11px] font-semibold text-brand-700">
                      Login below to reveal instantly
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <button
                      onClick={handleLoginToReveal}
                      className="w-full sm:w-auto px-7 py-3.5 rounded-2xl teal-pill-gradient text-white font-bold text-sm shadow-glow hover:opacity-95 flex items-center justify-center gap-2"
                    >
                      <Unlock className="w-4 h-4" /> Login / Verify Mobile to Reveal Price
                    </button>
                    <button
                      onClick={() => setStep(4)}
                      className="px-5 py-3 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Edit Condition
                    </button>
                  </div>
                </div>
              )}

              {/* UNLOCKED EXACT QUOTE */}
              {!quoteLoading && quoteData && quoteData.eligible && !quoteData.locked && (
                <div className="space-y-6">
                  <div className="rounded-3xl cashify-gradient text-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-400/20 text-brand-200 text-xs font-bold mb-2">
                        <Unlock className="w-3.5 h-3.5" /> Exact Price Unlocked • Customer {user?.id}
                      </div>
                      <h3 className="text-sm text-teal-100">
                        Guaranteed Selling Price for {model.name} ({variantLabel})
                      </h3>
                      <div className="font-display text-4xl sm:text-5xl font-extrabold text-white mt-1">
                        {formatINR(quoteData.finalPrice)}
                      </div>
                      <p className="text-xs text-teal-200/90 mt-2">
                        7-Day Nanded Price Lock • Zero Pickup Fees • Instant UPI / Cash
                      </p>
                    </div>

                    <div className="flex flex-col gap-2.5 shrink-0">
                      <button
                        onClick={() =>
                          navigate('checkout', {
                            modelId: model.id,
                            variantLabel,
                            condition,
                            promoCode: quoteData.promoApplied?.code || promoCode,
                            quoteData,
                          })
                        }
                        className="px-6 py-3.5 rounded-2xl bg-brand-400 text-slate-950 font-extrabold text-sm hover:bg-brand-300 transition shadow-lg flex items-center justify-center gap-2"
                      >
                        <Truck className="w-4 h-4" /> Sell Now — Free Pickup
                      </button>
                      <button
                        onClick={() => fetchQuote(undefined, promoCode, true)}
                        disabled={quoteSaved}
                        className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        {quoteSaved ? 'Saved to My Customer ID' : 'Save Quote for Later'}
                      </button>
                    </div>
                  </div>

                  {/* Promo Code Box */}
                  <form onSubmit={handleApplyPromo} className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-wrap items-center gap-3">
                    <Tag className="w-4 h-4 text-brand-700 shrink-0" />
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      placeholder="Have a promo? Try NANDED500 or WELCOME200"
                      className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono focus:outline-none focus:border-brand-500"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
                    >
                      Apply Promo
                    </button>
                    {quoteData.promoApplied && (
                      <span className="text-xs font-bold text-emerald-700">
                        ✓ {quoteData.promoApplied.code} applied (+{formatINR(quoteData.promoApplied.bonusAmount)})
                      </span>
                    )}
                  </form>

                  {/* Transparent Price Breakdown */}
                  <div className="border border-slate-200 rounded-2xl overflow-hidden">
                    <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 font-bold text-xs uppercase tracking-wider text-slate-600">
                      Transparent Valuation Breakdown
                    </div>
                    <div className="divide-y divide-slate-100">
                      {quoteData.breakdown.map((row, idx) => (
                        <div key={idx} className="px-5 py-3 flex items-center justify-between text-sm">
                          <span className="text-slate-700">{row.label}</span>
                          <span
                            className={`font-bold ${
                              row.type === 'deduction'
                                ? 'text-rose-600'
                                : row.type === 'bonus'
                                ? 'text-emerald-600'
                                : 'text-slate-900'
                            }`}
                          >
                            {row.amount >= 0 && row.type !== 'base' ? `+${formatINR(row.amount)}` : row.amount < 0 ? `-${formatINR(Math.abs(row.amount))}` : formatINR(row.amount)}
                          </span>
                        </div>
                      ))}
                      <div className="px-5 py-3.5 bg-brand-50/70 flex items-center justify-between font-extrabold text-base text-slate-900">
                        <span>Final Nanded Payout</span>
                        <span className="text-brand-800">{formatINR(quoteData.finalPrice)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <button
                      onClick={() => setStep(1)}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                    >
                      ← Re-evaluate Condition
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
