import React, { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  ShieldCheck,
  Zap,
  Truck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Star,
  Sparkles,
  HelpCircle,
  Lock,
  BadgeIndianRupee,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogoBadge, PhoneIllustration } from '../components/BrandPhoneArt';
import { apiRequest, formatINR } from '../utils/api';

const FAQS = [
  {
    q: 'Do you pick up phones outside Nanded?',
    a: 'No. Nanded Phone Buyer exclusively serves Nanded city and nearby Nanded PIN codes (431601 to 431606) so we can guarantee same-day 90-minute doorstep pickup and instant verification.',
  },
  {
    q: 'Why do I need to login to see the exact price?',
    a: 'Just like Cashify, logging in with your mobile number locks your 7-day price quote against your Customer ID, prevents automated scraping, and lets you track pickup & instant UPI payouts.',
  },
  {
    q: 'How and when do I get paid?',
    a: 'Our Nanded pickup executive performs a quick 10-minute 18-point check at your doorstep. Once verified, we transfer the full amount instantly via UPI (GPay/PhonePe), IMPS bank transfer, or cash before taking the device.',
  },
  {
    q: 'What documents are required when selling my phone?',
    a: 'Just keep a valid government photo ID (Aadhaar / Driving License / PAN) handy at pickup for safe ownership transfer. Original box & GST bill are optional and earn you extra bonus cash!',
  },
];

export default function HomePage({ navigate }) {
  const { catalog, setSelectedLocality, showToast } = useApp();
  const [heroSearch, setHeroSearch] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [pinStatus, setPinStatus] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  const searchHits = useMemo(() => {
    const q = heroSearch.trim().toLowerCase();
    if (!q) return [];
    return catalog.models.filter((m) => m.name.toLowerCase().includes(q)).slice(0, 6);
  }, [heroSearch, catalog.models]);

  const hotModels = useMemo(() => {
    return catalog.models.filter((m) => m.popular).slice(0, 8);
  }, [catalog.models]);

  async function checkPincode(e) {
    e.preventDefault();
    try {
      const res = await apiRequest(`/api/nanded/check?pincode=${encodeURIComponent(pinInput)}`);
      setPinStatus(res);
      if (res.serviceable && res.localities?.[0]) {
        setSelectedLocality(res.localities[0]);
        showToast(`Pickup confirmed for ${res.localities[0].name} (${res.pincode})!`);
      }
    } catch {
      setPinStatus({ serviceable: false, message: 'Could not verify PIN code.' });
    }
  }

  return (
    <div className="space-y-14 pb-16">
      {/* HERO SECTION */}
      <section className="cashify-gradient text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(circle_at_top_right,#42c8b7,transparent_55%)]" />
        <div className="max-w-7xl mx-auto px-4 py-12 lg:py-16 grid lg:grid-cols-12 gap-10 items-center relative">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-teal-200">
              <MapPin className="w-3.5 h-3.5 text-brand-400" />
              Exclusively in Nanded City • Free Same-Day Doorstep Pickup
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
              Sell Your Old Phone in <span className="text-brand-400">Nanded</span> for Instant Cash
            </h1>

            <p className="text-slate-200 text-base sm:text-lg max-w-2xl leading-relaxed">
              Check your phone&apos;s condition in 60 seconds, login to unlock your guaranteed Cashify-style offer, and get paid on the spot via UPI or Cash anywhere in Nanded.
            </p>

            {/* Hero Model Search */}
            <div className="relative max-w-xl">
              <div className="flex items-center bg-white rounded-2xl p-1.5 shadow-xl">
                <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search your phone model (e.g., iPhone 15, Galaxy S24, Nord 4)..."
                  className="flex-1 px-3 py-2.5 text-slate-900 text-sm focus:outline-none bg-transparent"
                />
                <button
                  onClick={() => navigate('brands', { search: heroSearch })}
                  className="px-5 py-2.5 rounded-xl teal-pill-gradient text-white font-bold text-sm hover:opacity-95 transition shrink-0"
                >
                  Sell Now
                </button>
              </div>

              {searchHits.length > 0 && (
                <div className="absolute left-0 right-0 mt-2 bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-30">
                  {searchHits.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => navigate('evaluate', { modelId: m.id })}
                      className="w-full px-4 py-3 text-left hover:bg-brand-50 flex items-center justify-between border-b last:border-none border-slate-100"
                    >
                      <div>
                        <div className="font-semibold text-sm">{m.name}</div>
                        <div className="text-xs text-slate-500">{m.series}</div>
                      </div>
                      <span className="text-xs font-bold text-brand-700">Evaluate →</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Trust metrics */}
            <div className="grid grid-cols-3 gap-4 pt-2 max-w-lg text-xs sm:text-sm">
              <div className="flex items-center gap-2 text-teal-100">
                <Zap className="w-4 h-4 text-brand-400 shrink-0" />
                <span>Instant UPI Pay</span>
              </div>
              <div className="flex items-center gap-2 text-teal-100">
                <Truck className="w-4 h-4 text-brand-400 shrink-0" />
                <span>90-Min Nanded Pickup</span>
              </div>
              <div className="flex items-center gap-2 text-teal-100">
                <ShieldCheck className="w-4 h-4 text-brand-400 shrink-0" />
                <span>100% Data Wipe</span>
              </div>
            </div>
          </div>

          {/* Right Card: Nanded Pincode Checker + Quick Promo */}
          <div className="lg:col-span-5">
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 space-y-5 shadow-2xl">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-brand-300">
                  Nanded Serviceability Check
                </div>
                <h3 className="font-display text-lg font-bold text-white mt-1">
                  Check Free Pickup in Your Nanded Area
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Active across Vazirabad, CIDCO, Shivaji Nagar, Taroda Naka, Degloor Naka, Airport Road & Vishnupuri.
                </p>
              </div>

              <form onSubmit={checkPincode} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter Nanded PIN (e.g. 431601)"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white text-slate-900 text-sm font-medium focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-brand-400 text-slate-950 font-bold text-sm hover:bg-brand-300 transition"
                >
                  Check
                </button>
              </form>

              {pinStatus && (
                <div
                  className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                    pinStatus.serviceable
                      ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-100'
                      : 'bg-rose-500/20 border border-rose-400/40 text-rose-100'
                  }`}
                >
                  {pinStatus.serviceable ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-300" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
                  )}
                  <span>{pinStatus.message}</span>
                </div>
              )}

              <div className="pt-3 border-t border-white/10">
                <div className="text-xs font-semibold text-teal-200 mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Active Nanded Bonus Codes
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {catalog.promoCodes.slice(0, 2).map((p) => (
                    <div key={p.code} className="bg-slate-900/60 border border-white/10 rounded-xl p-2.5">
                      <div className="font-mono font-bold text-brand-300">{p.code}</div>
                      <div className="text-[11px] text-slate-300 mt-0.5">+{formatINR(p.bonusAmount)} Bonus</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SELECT BRAND GRID */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-700">Step 1 • Choose Brand</span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Select Your Smartphone Brand
            </h2>
          </div>
          <button
            onClick={() => navigate('brands')}
            className="text-sm font-bold text-brand-700 hover:text-brand-800 flex items-center gap-1"
          >
            View All {catalog.models.length}+ Models <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {catalog.brands.map((brand) => {
            const count = catalog.models.filter((m) => m.brandId === brand.id).length;
            return (
              <button
                key={brand.id}
                onClick={() => navigate('brands', { brandId: brand.id })}
                className="group bg-white rounded-2xl p-4 border border-slate-200/80 shadow-card hover:border-brand-400 hover:shadow-glow transition flex flex-col items-center text-center gap-3"
              >
                <BrandLogoBadge brandId={brand.id} brandName={brand.name} size="md" />
                <div>
                  <div className="font-bold text-sm text-slate-900 group-hover:text-brand-700 transition">
                    {brand.name}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{count} models</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* TOP SELLING MODELS */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-700">Most Demanded in Nanded</span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Popular Phones We Buy Daily
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {hotModels.map((model) => {
            const maxBase = Math.max(...model.variants.map((v) => v.basePrice));
            return (
              <div
                key={model.id}
                className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-card hover:shadow-xl hover:border-brand-300 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                      {model.series}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700">
                      <Lock className="w-3 h-3" /> Login to Reveal
                    </span>
                  </div>
                  <div className="py-3 bg-white border border-slate-100 rounded-2xl mb-4">
                    <PhoneIllustration
                      modelId={model.id}
                      brandId={model.brandId}
                      modelName={model.name}
                      series={model.series}
                      imageUrl={model.imageUrl}
                      size="md"
                    />
                  </div>
                  <h3 className="font-bold text-base text-slate-900">{model.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Variants: {model.variants.map((v) => v.label).join(' • ')}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-slate-400">Up to</div>
                    <div className="font-display font-extrabold text-base text-slate-900">
                      {formatINR(Math.round(maxBase * 1.12))}*
                    </div>
                  </div>
                  <button
                    onClick={() => navigate('evaluate', { modelId: model.id })}
                    className="px-4 py-2 rounded-xl teal-pill-gradient text-white text-xs font-bold hover:opacity-95 transition"
                  >
                    Sell Phone
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white border-y border-slate-200/80 py-14">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-700">Simple 3-Step Process</span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              How Nanded Phone Buyer Works
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                icon: Search,
                title: 'Select Phone & Condition',
                desc: 'Pick your brand, model, storage variant, and answer quick condition questions about screen, body, battery & accessories.',
              },
              {
                step: '02',
                icon: Lock,
                title: 'Login to Reveal Exact Price',
                desc: 'Verify with your mobile number (OTP or Password) to unlock your exact Nanded payout offer & lock it for 7 days under your Customer ID.',
              },
              {
                step: '03',
                icon: BadgeIndianRupee,
                title: 'Nanded Pickup & Instant Cash',
                desc: 'Book a free doorstep slot anywhere in Nanded. Our agent checks the phone in 10 mins and sends instant UPI / IMPS / Cash.',
              },
            ].map((item) => (
              <div key={item.step} className="rounded-3xl bg-slate-50 border border-slate-200/70 p-6 relative">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl teal-pill-gradient text-white flex items-center justify-center shadow-sm">
                    <item.icon className="w-6 h-6" />
                  </div>
                  <span className="font-display text-3xl font-extrabold text-slate-200">{item.step}</span>
                </div>
                <h3 className="font-bold text-lg text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NANDED LOCALITIES & REVIEWS */}
      <section className="max-w-7xl mx-auto px-4 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 shadow-card">
          <div className="flex items-center gap-2 text-brand-700 text-xs font-bold uppercase tracking-wider mb-2">
            <MapPin className="w-4 h-4" /> Nanded City Coverage
          </div>
          <h3 className="font-display text-xl font-extrabold text-slate-900 mb-4">
            We Pick Up From Every Corner of Nanded
          </h3>
          <div className="flex flex-wrap gap-2">
            {catalog.localities.map((loc) => (
              <span
                key={loc.id}
                className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200/70"
              >
                {loc.name} <span className="text-slate-400">({loc.pincode})</span>
              </span>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-card">
            <div className="flex items-center gap-1 text-amber-500 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
              <span className="text-xs font-bold text-slate-700 ml-2">4.9/5 in Nanded</span>
            </div>
            <p className="text-sm text-slate-700 italic">
              &ldquo;Sold my iPhone 14 from Vazirabad within 2 hours of booking. The pickup agent checked the device at home and sent ₹32,500 on GPay before leaving!&rdquo;
            </p>
            <div className="text-xs font-bold text-slate-900 mt-2">— Rahul D., Vazirabad, Nanded</div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-card">
            <div className="flex items-center gap-1 text-amber-500 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <p className="text-sm text-slate-700 italic">
              &ldquo;Better price than local Mondha shops and zero bargaining headache. Used NANDED500 code and tracked everything in My Orders.&rdquo;
            </p>
            <div className="text-xs font-bold text-slate-900 mt-2">— Sneha K., CIDCO New Nanded</div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-6">
          <h2 className="font-display text-2xl font-extrabold text-slate-900 flex items-center justify-center gap-2">
            <HelpCircle className="w-6 h-6 text-brand-600" /> Frequently Asked Questions
          </h2>
        </div>
        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full px-5 py-4 text-left font-bold text-sm text-slate-900 flex items-center justify-between"
              >
                <span>{item.q}</span>
                <span className="text-brand-600 text-lg">{openFaq === idx ? '−' : '+'}</span>
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
