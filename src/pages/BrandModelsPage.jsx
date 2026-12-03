import React, { useMemo, useState } from 'react';
import { Search, ArrowLeft, SlidersHorizontal, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogoBadge, PhoneIllustration } from '../components/BrandPhoneArt';
import { formatINR } from '../utils/api';

export default function BrandModelsPage({ initialBrandId = 'all', initialSearch = '', navigate }) {
  const { catalog } = useApp();
  const [selectedBrand, setSelectedBrand] = useState(initialBrandId || 'all');
  const [query, setQuery] = useState(initialSearch || '');
  const [sortBy, setSortBy] = useState('popular'); // 'popular' | 'price_desc' | 'name'

  const filteredModels = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = catalog.models.filter((m) => {
      if (selectedBrand !== 'all' && m.brandId !== selectedBrand) return false;
      if (q) {
        const brand = catalog.brands.find((b) => b.id === m.brandId);
        return (
          m.name.toLowerCase().includes(q) ||
          m.series.toLowerCase().includes(q) ||
          (brand && brand.name.toLowerCase().includes(q))
        );
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_desc') {
        const maxA = Math.max(...a.variants.map((v) => v.basePrice));
        const maxB = Math.max(...b.variants.map((v) => v.basePrice));
        return maxB - maxA;
      }
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (a.popular !== b.popular) return a.popular ? -1 : 1;
      const maxA = Math.max(...a.variants.map((v) => v.basePrice));
      const maxB = Math.max(...b.variants.map((v) => v.basePrice));
      return maxB - maxA;
    });
  }, [catalog, selectedBrand, query, sortBy]);

  const activeBrandObj = catalog.brands.find((b) => b.id === selectedBrand);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('home')}
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-slate-900">
              {activeBrandObj ? `Sell ${activeBrandObj.name} Phones in Nanded` : 'All Smartphone Brands & Models'}
            </h1>
            <p className="text-xs text-slate-500">
              Showing {filteredModels.length} models • Pick your phone to check exact Nanded offer price
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter model name..."
              className="pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-brand-500"
            />
          </div>
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent font-semibold text-slate-700 focus:outline-none"
            >
              <option value="popular">Popular First</option>
              <option value="price_desc">Highest Value</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Brand Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedBrand('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition border ${
            selectedBrand === 'all'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:border-brand-400'
          }`}
        >
          All Brands ({catalog.models.length})
        </button>
        {catalog.brands.map((b) => {
          const count = catalog.models.filter((m) => m.brandId === b.id).length;
          return (
            <button
              key={b.id}
              onClick={() => setSelectedBrand(b.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition border flex items-center gap-2 ${
                selectedBrand === b.id
                  ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-brand-400'
              }`}
            >
              <BrandLogoBadge brandId={b.id} brandName={b.name} size="sm" />
              <span>
                {b.name} ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Models Grid */}
      {filteredModels.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <p className="text-slate-600 font-medium">No models match your search.</p>
          <button
            onClick={() => {
              setSelectedBrand('all');
              setQuery('');
            }}
            className="mt-3 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredModels.map((model) => {
            const maxBase = Math.max(...model.variants.map((v) => v.basePrice));
            return (
              <div
                key={model.id}
                onClick={() => navigate('evaluate', { modelId: model.id })}
                className="cursor-pointer group bg-white rounded-3xl border border-slate-200 p-5 shadow-card hover:border-brand-400 hover:shadow-xl transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {model.series}
                    </span>
                    {model.popular && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        POPULAR
                      </span>
                    )}
                  </div>
                  <div className="py-3 bg-white border border-slate-100 rounded-2xl mb-4 group-hover:border-brand-200 transition">
                    <PhoneIllustration
                      modelId={model.id}
                      brandId={model.brandId}
                      modelName={model.name}
                      series={model.series}
                      imageUrl={model.imageUrl}
                      size="md"
                    />
                  </div>
                  <h3 className="font-bold text-base text-slate-900 group-hover:text-brand-700 transition">
                    {model.name}
                  </h3>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {model.variants.map((v) => (
                      <span
                        key={v.label}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600"
                      >
                        {v.label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" /> Exact price on login
                    </div>
                    <div className="font-display font-extrabold text-sm text-slate-900">
                      Up to {formatINR(Math.round(maxBase * 1.12))}
                    </div>
                  </div>
                  <span className="px-3.5 py-2 rounded-xl teal-pill-gradient text-white text-xs font-bold">
                    Check Value
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
