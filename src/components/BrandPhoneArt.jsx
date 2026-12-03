import React, { useEffect, useState } from 'react';

const BRAND_STYLES = {
  apple: { bg: 'from-slate-900 to-slate-700', badge: 'bg-slate-900 text-white', short: 'Apple' },
  samsung: { bg: 'from-blue-900 to-indigo-700', badge: 'bg-blue-700 text-white', short: 'SAMSUNG' },
  oneplus: { bg: 'from-rose-600 to-red-700', badge: 'bg-red-600 text-white', short: '1+' },
  xiaomi: { bg: 'from-orange-500 to-amber-600', badge: 'bg-orange-500 text-white', short: 'mi' },
  vivo: { bg: 'from-indigo-600 to-blue-600', badge: 'bg-indigo-600 text-white', short: 'vivo' },
  iqoo: { bg: 'from-amber-500 to-yellow-600', badge: 'bg-amber-500 text-slate-950', short: 'iQOO' },
  oppo: { bg: 'from-emerald-600 to-green-700', badge: 'bg-emerald-600 text-white', short: 'oppo' },
  realme: { bg: 'from-yellow-400 to-amber-500', badge: 'bg-yellow-400 text-slate-900', short: 'realme' },
  poco: { bg: 'from-amber-400 to-slate-900', badge: 'bg-yellow-400 text-slate-950', short: 'POCO' },
  google: { bg: 'from-blue-600 to-teal-500', badge: 'bg-blue-600 text-white', short: 'G Pixel' },
  motorola: { bg: 'from-slate-800 to-blue-900', badge: 'bg-slate-800 text-white', short: 'moto' },
  nothing: { bg: 'from-zinc-900 to-zinc-700', badge: 'bg-zinc-900 text-white', short: 'NOTHING' },
  honor: { bg: 'from-sky-600 to-cyan-700', badge: 'bg-sky-600 text-white', short: 'HONOR+' },
};

export function getCategoryFallbackPhoto(brandId = '', series = '', modelName = '') {
  const txt = `${series} ${modelName}`.toLowerCase();
  if (brandId === 'apple') {
    if (txt.includes('pro')) return '/phones/iphone-16-pro-max.jpg';
    if (txt.includes('se') || txt.includes('xr')) return '/phones/iphone-se-3.jpg';
    return '/phones/iphone-15.jpg';
  }
  if (brandId === 'samsung') {
    if (txt.includes('fold')) return '/phones/galaxy-z-fold6.jpg';
    if (txt.includes('flip')) return '/phones/galaxy-z-flip6.jpg';
    if (txt.includes('ultra')) return '/phones/galaxy-s24-ultra.jpg';
    if (txt.includes('a') || txt.includes('m') || txt.includes('f')) return '/phones/galaxy-a55.jpg';
    return '/phones/galaxy-s24.jpg';
  }
  if (brandId === 'oneplus') {
    if (txt.includes('open') || txt.includes('fold')) return '/phones/oneplus-open.jpg';
    if (txt.includes('nord')) return '/phones/oneplus-nord-4.jpg';
    return '/phones/oneplus-12.jpg';
  }
  if (brandId === 'xiaomi') {
    if (txt.includes('redmi')) return '/phones/redmi-note-13-pro-plus.jpg';
    return '/phones/xiaomi-14.jpg';
  }
  if (brandId === 'vivo') {
    if (txt.includes('x100') || txt.includes('x90') || txt.includes('x series')) return '/phones/vivo-x100-pro.jpg';
    return '/phones/vivo-v40-pro.jpg';
  }
  if (brandId === 'iqoo') return '/phones/iqoo-12.jpg';
  if (brandId === 'oppo') {
    if (txt.includes('flip') || txt.includes('find')) return '/phones/oppo-find-n3-flip.jpg';
    return '/phones/oppo-reno-12-pro.jpg';
  }
  if (brandId === 'realme') {
    if (txt.includes('gt')) return '/phones/realme-gt-6.jpg';
    return '/phones/realme-13-pro-plus.jpg';
  }
  if (brandId === 'poco') return '/phones/poco-f6.jpg';
  if (brandId === 'google') {
    if (txt.includes('9')) return '/phones/pixel-9-pro.jpg';
    return '/phones/pixel-8.jpg';
  }
  if (brandId === 'motorola') {
    if (txt.includes('razr')) return '/phones/moto-razr-50-ultra.jpg';
    return '/phones/moto-edge-50-pro.jpg';
  }
  if (brandId === 'nothing') {
    if (txt.includes('cmf')) return '/phones/cmf-phone-1.jpg';
    return '/phones/nothing-phone-2.jpg';
  }
  if (brandId === 'honor') {
    if (txt.includes('infinix')) return '/phones/infinix-gt-20-pro.jpg';
    if (txt.includes('tecno')) return '/phones/tecno-camon-30.jpg';
    return '/phones/honor-200-pro.jpg';
  }
  return '/phones/iphone-15.jpg';
}

export function BrandLogoBadge({ brandId, brandName, size = 'md' }) {
  const style = BRAND_STYLES[brandId] || {
    bg: 'from-teal-600 to-emerald-700',
    badge: 'bg-teal-600 text-white',
    short: (brandName || 'NPB').slice(0, 6),
  };

  const dims = size === 'lg' ? 'w-16 h-16 text-sm' : size === 'sm' ? 'w-10 h-10 text-[10px]' : 'w-12 h-12 text-xs';

  return (
    <div
      className={`${dims} rounded-2xl bg-gradient-to-br ${style.bg} flex items-center justify-center font-extrabold tracking-tight text-white shadow-sm select-none shrink-0`}
    >
      {brandId === 'apple' ? (
        <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true">
          <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
        </svg>
      ) : (
        <span className="px-1 text-center leading-none">{style.short}</span>
      )}
    </div>
  );
}

export function PhoneIllustration({ modelId, brandId, modelName = '', series = '', imageUrl, size = 'md' }) {
  const fallbackSrc = getCategoryFallbackPhoto(brandId, series, modelName);
  const primarySrc = imageUrl || (modelId ? `/phones/${modelId}.jpg` : fallbackSrc);
  const [src, setSrc] = useState(primarySrc);

  useEffect(() => {
    setSrc(imageUrl || (modelId ? `/phones/${modelId}.jpg` : fallbackSrc));
  }, [modelId, imageUrl, fallbackSrc]);

  const boxClass =
    size === 'lg'
      ? 'w-44 h-52 p-3'
      : size === 'sm'
      ? 'w-12 h-14 p-1'
      : 'w-32 h-36 p-2';

  return (
    <div className={`${boxClass} mx-auto flex items-center justify-center bg-white rounded-2xl select-none overflow-hidden`}>
      <img
        src={src}
        alt={modelName || 'Smartphone'}
        loading="lazy"
        onError={() => {
          if (src !== fallbackSrc) {
            setSrc(fallbackSrc);
          }
        }}
        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
      />
    </div>
  );
}
