export const NANDED_LOCALITIES = [
  { id: 'vazirabad', name: 'Vazirabad', pincode: '431601', pickupEta: '90 mins Express', active: true },
  { id: 'shivaji-nagar', name: 'Shivaji Nagar', pincode: '431602', pickupEta: '90 mins Express', active: true },
  { id: 'cidco', name: 'CIDCO New Nanded', pincode: '431603', pickupEta: '2 Hours Express', active: true },
  { id: 'taroda-naka', name: 'Taroda Naka & Taroda Bk', pincode: '431605', pickupEta: '2 Hours Express', active: true },
  { id: 'vip-road', name: 'VIP Road & Doctor Lane', pincode: '431601', pickupEta: '90 mins Express', active: true },
  { id: 'workshop-corner', name: 'Workshop Corner & Bhagya Nagar', pincode: '431605', pickupEta: '2 Hours Express', active: true },
  { id: 'hingoli-naka', name: 'Hingoli Naka & Maltekdi', pincode: '431602', pickupEta: '2 Hours Express', active: true },
  { id: 'degloor-naka', name: 'Degloor Naka & Itwara', pincode: '431604', pickupEta: '2–3 Hours', active: true },
  { id: 'kautha', name: 'Kautha & Waghala', pincode: '431603', pickupEta: '2–3 Hours', active: true },
  { id: 'peer-burhan', name: 'Peer Burhan Nagar & Kalamandir', pincode: '431605', pickupEta: '2 Hours Express', active: true },
  { id: 'airport-road', name: 'Airport Road & MIDC', pincode: '431606', pickupEta: '2–3 Hours', active: true },
  { id: 'vishnupuri', name: 'Vishnupuri & SRTMUN Campus', pincode: '431606', pickupEta: 'Same Day Pickup', active: true },
  { id: 'sachkhand-sahib', name: 'Takhat Sachkhand & Guruwar Peth', pincode: '431601', pickupEta: '90 mins Express', active: true },
  { id: 'mondha', name: 'Old Mondha & New Mondha', pincode: '431601', pickupEta: '90 mins Express', active: true },
  { id: 'gokul-nagar', name: 'Gokul Nagar & Shastri Nagar', pincode: '431602', pickupEta: '2 Hours Express', active: true },
];

export const VALID_NANDED_PINCODES = ['431601', '431602', '431603', '431604', '431605', '431606'];

export const PROMO_CODES = [
  {
    code: 'NANDED500',
    title: 'Nanded Express Bonus',
    description: 'Extra ₹500 on phones valued ₹15,000 or more',
    bonusAmount: 500,
    minValue: 15000,
    active: true,
  },
  {
    code: 'WELCOME200',
    title: 'First-Time Seller Bonus',
    description: 'Extra ₹200 instant bonus on any working smartphone',
    bonusAmount: 200,
    minValue: 4000,
    active: true,
  },
  {
    code: 'FLAGSHIP1000',
    title: 'Flagship Upgrade Bonus',
    description: 'Extra ₹1,000 on flagship phones valued ₹40,000+',
    bonusAmount: 1000,
    minValue: 40000,
    active: true,
  },
];

export const INITIAL_BRANDS = [
  { id: 'apple', name: 'Apple', slug: 'apple', color: '#111827', accent: '#374151', tagline: 'iPhones & Pro Series', popular: true },
  { id: 'samsung', name: 'Samsung', slug: 'samsung', color: '#1428A0', accent: '#2563EB', tagline: 'Galaxy S, Z & A Series', popular: true },
  { id: 'oneplus', name: 'OnePlus', slug: 'oneplus', color: '#EB0028', accent: '#DC2626', tagline: 'Number & Nord Series', popular: true },
  { id: 'xiaomi', name: 'Xiaomi / Redmi', slug: 'xiaomi', color: '#FF6900', accent: '#EA580C', tagline: 'Xiaomi & Redmi Note', popular: true },
  { id: 'vivo', name: 'Vivo', slug: 'vivo', color: '#415FFF', accent: '#4F46E5', tagline: 'X, V & T Series', popular: true },
  { id: 'iqoo', name: 'iQOO', slug: 'iqoo', color: '#F59E0B', accent: '#D97706', tagline: 'Neo, Z & Flagships', popular: true },
  { id: 'oppo', name: 'OPPO', slug: 'oppo', color: '#16A34A', accent: '#15803D', tagline: 'Reno, F & Find Series', popular: true },
  { id: 'realme', name: 'Realme', slug: 'realme', color: '#EAB308', accent: '#CA8A04', tagline: 'GT, Number & Narzo', popular: true },
  { id: 'poco', name: 'POCO', slug: 'poco', color: '#CA8A04', accent: '#1F2937', tagline: 'F, X & M Series', popular: true },
  { id: 'google', name: 'Google Pixel', slug: 'google', color: '#2563EB', accent: '#10B981', tagline: 'Pixel Pro & a-Series', popular: true },
  { id: 'motorola', name: 'Motorola', slug: 'motorola', color: '#0F172A', accent: '#3B82F6', tagline: 'Edge, Razr & Moto G', popular: false },
  { id: 'nothing', name: 'Nothing', slug: 'nothing', color: '#18181B', accent: '#EF4444', tagline: 'Phone (2), (2a) & CMF', popular: false },
  { id: 'honor', name: 'Honor / Tecno / Infinix', slug: 'honor', color: '#0284C7', accent: '#0EA5E9', tagline: 'Honor, Camon & GT', popular: false },
];

function m(id, brandId, name, series, popular, variants) {
  return {
    id,
    brandId,
    name,
    series,
    popular,
    variants: variants.map(([label, price]) => ({ label, basePrice: price })),
  };
}

export const INITIAL_MODELS = [
  // APPLE
  m('iphone-16-pro-max', 'apple', 'Apple iPhone 16 Pro Max', 'iPhone 16 Series', true, [['256 GB', 96000], ['512 GB', 105000], ['1 TB', 114000]]),
  m('iphone-16-pro', 'apple', 'Apple iPhone 16 Pro', 'iPhone 16 Series', true, [['128 GB', 81000], ['256 GB', 88000], ['512 GB', 96000]]),
  m('iphone-16-plus', 'apple', 'Apple iPhone 16 Plus', 'iPhone 16 Series', false, [['128 GB', 61000], ['256 GB', 67000], ['512 GB', 74000]]),
  m('iphone-16', 'apple', 'Apple iPhone 16', 'iPhone 16 Series', true, [['128 GB', 55000], ['256 GB', 61000], ['512 GB', 68000]]),
  m('iphone-15-pro-max', 'apple', 'Apple iPhone 15 Pro Max', 'iPhone 15 Series', true, [['256 GB', 79000], ['512 GB', 86000], ['1 TB', 94000]]),
  m('iphone-15-pro', 'apple', 'Apple iPhone 15 Pro', 'iPhone 15 Series', false, [['128 GB', 67000], ['256 GB', 73000], ['512 GB', 80000]]),
  m('iphone-15-plus', 'apple', 'Apple iPhone 15 Plus', 'iPhone 15 Series', false, [['128 GB', 47000], ['256 GB', 52000], ['512 GB', 58000]]),
  m('iphone-15', 'apple', 'Apple iPhone 15', 'iPhone 15 Series', true, [['128 GB', 43000], ['256 GB', 48000], ['512 GB', 54000]]),
  m('iphone-14-pro-max', 'apple', 'Apple iPhone 14 Pro Max', 'iPhone 14 Series', false, [['128 GB', 54000], ['256 GB', 59000], ['512 GB', 64000]]),
  m('iphone-14-pro', 'apple', 'Apple iPhone 14 Pro', 'iPhone 14 Series', false, [['128 GB', 48000], ['256 GB', 53000], ['512 GB', 58000]]),
  m('iphone-14-plus', 'apple', 'Apple iPhone 14 Plus', 'iPhone 14 Series', false, [['128 GB', 34000], ['256 GB', 38000]]),
  m('iphone-14', 'apple', 'Apple iPhone 14', 'iPhone 14 Series', true, [['128 GB', 32000], ['256 GB', 36000], ['512 GB', 40000]]),
  m('iphone-13-pro-max', 'apple', 'Apple iPhone 13 Pro Max', 'iPhone 13 Series', false, [['128 GB', 40000], ['256 GB', 44000], ['512 GB', 48000]]),
  m('iphone-13-pro', 'apple', 'Apple iPhone 13 Pro', 'iPhone 13 Series', false, [['128 GB', 36000], ['256 GB', 40000]]),
  m('iphone-13', 'apple', 'Apple iPhone 13', 'iPhone 13 Series', true, [['128 GB', 26500], ['256 GB', 30000], ['512 GB', 33000]]),
  m('iphone-13-mini', 'apple', 'Apple iPhone 13 Mini', 'iPhone 13 Series', false, [['128 GB', 22000], ['256 GB', 25000]]),
  m('iphone-12-pro-max', 'apple', 'Apple iPhone 12 Pro Max', 'iPhone 12 Series', false, [['128 GB', 28000], ['256 GB', 31000]]),
  m('iphone-12', 'apple', 'Apple iPhone 12', 'iPhone 12 Series', false, [['64 GB', 18000], ['128 GB', 20500], ['256 GB', 23000]]),
  m('iphone-11', 'apple', 'Apple iPhone 11', 'iPhone 11 Series', false, [['64 GB', 13500], ['128 GB', 15500]]),
  m('iphone-se-3', 'apple', 'Apple iPhone SE (3rd Gen)', 'iPhone SE', false, [['64 GB', 15000], ['128 GB', 17500]]),
  m('iphone-xr', 'apple', 'Apple iPhone XR', 'Classic', false, [['64 GB', 10500], ['128 GB', 12500]]),

  // SAMSUNG
  m('galaxy-s24-ultra', 'samsung', 'Samsung Galaxy S24 Ultra', 'Galaxy S Series', true, [['12 GB / 256 GB', 68000], ['12 GB / 512 GB', 75000], ['12 GB / 1 TB', 83000]]),
  m('galaxy-s24-plus', 'samsung', 'Samsung Galaxy S24+', 'Galaxy S Series', false, [['12 GB / 256 GB', 51000], ['12 GB / 512 GB', 56000]]),
  m('galaxy-s24', 'samsung', 'Samsung Galaxy S24', 'Galaxy S Series', true, [['8 GB / 128 GB', 40000], ['8 GB / 256 GB', 44000]]),
  m('galaxy-s23-ultra', 'samsung', 'Samsung Galaxy S23 Ultra', 'Galaxy S Series', true, [['12 GB / 256 GB', 51000], ['12 GB / 512 GB', 56000]]),
  m('galaxy-s23', 'samsung', 'Samsung Galaxy S23 5G', 'Galaxy S Series', true, [['8 GB / 128 GB', 29000], ['8 GB / 256 GB', 32500]]),
  m('galaxy-s23-fe', 'samsung', 'Samsung Galaxy S23 FE', 'Galaxy S Series', false, [['8 GB / 128 GB', 21500], ['8 GB / 256 GB', 24000]]),
  m('galaxy-s22-ultra', 'samsung', 'Samsung Galaxy S22 Ultra', 'Galaxy S Series', false, [['12 GB / 256 GB', 35000], ['12 GB / 512 GB', 39000]]),
  m('galaxy-z-fold6', 'samsung', 'Samsung Galaxy Z Fold6', 'Galaxy Z Fold', false, [['12 GB / 256 GB', 84000], ['12 GB / 512 GB', 92000]]),
  m('galaxy-z-flip6', 'samsung', 'Samsung Galaxy Z Flip6', 'Galaxy Z Flip', false, [['12 GB / 256 GB', 52000], ['12 GB / 512 GB', 57000]]),
  m('galaxy-z-fold5', 'samsung', 'Samsung Galaxy Z Fold5', 'Galaxy Z Fold', false, [['12 GB / 256 GB', 61000], ['12 GB / 512 GB', 66000]]),
  m('galaxy-z-flip5', 'samsung', 'Samsung Galaxy Z Flip5', 'Galaxy Z Flip', false, [['8 GB / 256 GB', 35000], ['8 GB / 512 GB', 39000]]),
  m('galaxy-a55', 'samsung', 'Samsung Galaxy A55 5G', 'Galaxy A Series', true, [['8 GB / 128 GB', 21000], ['8 GB / 256 GB', 23500], ['12 GB / 256 GB', 25500]]),
  m('galaxy-a54', 'samsung', 'Samsung Galaxy A54 5G', 'Galaxy A Series', false, [['8 GB / 128 GB', 16000], ['8 GB / 256 GB', 18000]]),
  m('galaxy-a35', 'samsung', 'Samsung Galaxy A35 5G', 'Galaxy A Series', false, [['8 GB / 128 GB', 16500], ['8 GB / 256 GB', 18500]]),
  m('galaxy-a34', 'samsung', 'Samsung Galaxy A34 5G', 'Galaxy A Series', false, [['8 GB / 128 GB', 13000], ['8 GB / 256 GB', 14800]]),
  m('galaxy-a15', 'samsung', 'Samsung Galaxy A15 5G', 'Galaxy A Series', false, [['6 GB / 128 GB', 9500], ['8 GB / 128 GB', 10800], ['8 GB / 256 GB', 12000]]),
  m('galaxy-m55', 'samsung', 'Samsung Galaxy M55 5G', 'Galaxy M Series', false, [['8 GB / 128 GB', 14500], ['8 GB / 256 GB', 16500]]),
  m('galaxy-m34', 'samsung', 'Samsung Galaxy M34 5G', 'Galaxy M Series', false, [['6 GB / 128 GB', 9200], ['8 GB / 128 GB', 10500]]),
  m('galaxy-f54', 'samsung', 'Samsung Galaxy F54 5G', 'Galaxy F Series', false, [['8 GB / 256 GB', 13500]]),

  // ONEPLUS
  m('oneplus-12', 'oneplus', 'OnePlus 12 5G', 'Flagship', true, [['12 GB / 256 GB', 41000], ['16 GB / 512 GB', 46000]]),
  m('oneplus-12r', 'oneplus', 'OnePlus 12R 5G', 'R Series', true, [['8 GB / 128 GB', 25000], ['8 GB / 256 GB', 27500], ['16 GB / 256 GB', 30000]]),
  m('oneplus-11', 'oneplus', 'OnePlus 11 5G', 'Flagship', false, [['8 GB / 128 GB', 27000], ['16 GB / 256 GB', 31000]]),
  m('oneplus-11r', 'oneplus', 'OnePlus 11R 5G', 'R Series', true, [['8 GB / 128 GB', 19500], ['16 GB / 256 GB', 23000]]),
  m('oneplus-10-pro', 'oneplus', 'OnePlus 10 Pro', 'Flagship', false, [['8 GB / 128 GB', 22000], ['12 GB / 256 GB', 25000]]),
  m('oneplus-10r', 'oneplus', 'OnePlus 10R 5G', 'R Series', false, [['8 GB / 128 GB', 15000], ['12 GB / 256 GB', 17500]]),
  m('oneplus-nord-4', 'oneplus', 'OnePlus Nord 4 5G', 'Nord Series', true, [['8 GB / 128 GB', 18500], ['8 GB / 256 GB', 20500], ['12 GB / 256 GB', 22500]]),
  m('oneplus-nord-ce4', 'oneplus', 'OnePlus Nord CE 4 5G', 'Nord Series', true, [['8 GB / 128 GB', 15000], ['8 GB / 256 GB', 16800]]),
  m('oneplus-nord-ce4-lite', 'oneplus', 'OnePlus Nord CE 4 Lite', 'Nord Series', false, [['8 GB / 128 GB', 11500], ['8 GB / 256 GB', 13000]]),
  m('oneplus-nord-3', 'oneplus', 'OnePlus Nord 3 5G', 'Nord Series', false, [['8 GB / 128 GB', 15000], ['16 GB / 256 GB', 18000]]),
  m('oneplus-nord-ce3', 'oneplus', 'OnePlus Nord CE 3 5G', 'Nord Series', false, [['8 GB / 128 GB', 12500], ['12 GB / 256 GB', 14500]]),
  m('oneplus-open', 'oneplus', 'OnePlus Open', 'Foldable', false, [['16 GB / 512 GB', 68000]]),

  // XIAOMI / REDMI
  m('xiaomi-14-ultra', 'xiaomi', 'Xiaomi 14 Ultra', 'Xiaomi Flagship', false, [['16 GB / 512 GB', 58000]]),
  m('xiaomi-14', 'xiaomi', 'Xiaomi 14 5G', 'Xiaomi Flagship', true, [['12 GB / 512 GB', 39000]]),
  m('xiaomi-14-civi', 'xiaomi', 'Xiaomi 14 CIVI', 'Xiaomi CIVI', false, [['8 GB / 256 GB', 25000], ['12 GB / 512 GB', 28500]]),
  m('xiaomi-13-pro', 'xiaomi', 'Xiaomi 13 Pro', 'Xiaomi Flagship', false, [['12 GB / 256 GB', 33000]]),
  m('redmi-note-13-pro-plus', 'xiaomi', 'Redmi Note 13 Pro+ 5G', 'Redmi Note', true, [['8 GB / 256 GB', 18500], ['12 GB / 256 GB', 20500], ['12 GB / 512 GB', 22500]]),
  m('redmi-note-13-pro', 'xiaomi', 'Redmi Note 13 Pro 5G', 'Redmi Note', true, [['8 GB / 128 GB', 15000], ['8 GB / 256 GB', 16500], ['12 GB / 256 GB', 18000]]),
  m('redmi-note-13', 'xiaomi', 'Redmi Note 13 5G', 'Redmi Note', false, [['6 GB / 128 GB', 10200], ['8 GB / 256 GB', 12000], ['12 GB / 256 GB', 13200]]),
  m('redmi-note-12-pro-plus', 'xiaomi', 'Redmi Note 12 Pro+ 5G', 'Redmi Note', false, [['8 GB / 256 GB', 14500], ['12 GB / 256 GB', 16000]]),
  m('redmi-note-12-pro', 'xiaomi', 'Redmi Note 12 Pro 5G', 'Redmi Note', false, [['6 GB / 128 GB', 11500], ['8 GB / 256 GB', 13200]]),
  m('redmi-note-12', 'xiaomi', 'Redmi Note 12 5G', 'Redmi Note', false, [['4 GB / 128 GB', 8000], ['6 GB / 128 GB', 9200]]),
  m('redmi-13-5g', 'xiaomi', 'Redmi 13 5G', 'Redmi Number', false, [['6 GB / 128 GB', 8500], ['8 GB / 128 GB', 9500]]),
  m('redmi-12-5g', 'xiaomi', 'Redmi 12 5G', 'Redmi Number', false, [['4 GB / 128 GB', 6800], ['6 GB / 128 GB', 7600], ['8 GB / 256 GB', 8800]]),

  // VIVO
  m('vivo-x100-pro', 'vivo', 'Vivo X100 Pro 5G', 'X Series', false, [['16 GB / 512 GB', 51000]]),
  m('vivo-x100', 'vivo', 'Vivo X100 5G', 'X Series', false, [['12 GB / 256 GB', 37000], ['16 GB / 512 GB', 42000]]),
  m('vivo-v40-pro', 'vivo', 'Vivo V40 Pro 5G', 'V Series', true, [['8 GB / 256 GB', 31000], ['12 GB / 512 GB', 35000]]),
  m('vivo-v40', 'vivo', 'Vivo V40 5G', 'V Series', false, [['8 GB / 128 GB', 22500], ['8 GB / 256 GB', 24500], ['12 GB / 512 GB', 27500]]),
  m('vivo-v30-pro', 'vivo', 'Vivo V30 Pro 5G', 'V Series', true, [['8 GB / 256 GB', 25000], ['12 GB / 512 GB', 28000]]),
  m('vivo-v30', 'vivo', 'Vivo V30 5G', 'V Series', false, [['8 GB / 128 GB', 19500], ['8 GB / 256 GB', 21500], ['12 GB / 256 GB', 23000]]),
  m('vivo-v29-pro', 'vivo', 'Vivo V29 Pro 5G', 'V Series', false, [['8 GB / 256 GB', 20500], ['12 GB / 256 GB', 22500]]),
  m('vivo-t3-ultra', 'vivo', 'Vivo T3 Ultra 5G', 'T Series', false, [['8 GB / 128 GB', 19500], ['12 GB / 256 GB', 22500]]),
  m('vivo-t3', 'vivo', 'Vivo T3 5G', 'T Series', false, [['8 GB / 128 GB', 11800], ['8 GB / 256 GB', 13200]]),
  m('vivo-y200', 'vivo', 'Vivo Y200 5G', 'Y Series', false, [['8 GB / 128 GB', 11200], ['8 GB / 256 GB', 12500]]),

  // IQOO
  m('iqoo-12', 'iqoo', 'iQOO 12 5G', 'Flagship', true, [['12 GB / 256 GB', 35000], ['16 GB / 512 GB', 39500]]),
  m('iqoo-neo-9-pro', 'iqoo', 'iQOO Neo 9 Pro 5G', 'Neo Series', true, [['8 GB / 128 GB', 22500], ['8 GB / 256 GB', 24500], ['12 GB / 256 GB', 26500]]),
  m('iqoo-neo-7-pro', 'iqoo', 'iQOO Neo 7 Pro', 'Neo Series', false, [['8 GB / 128 GB', 18000], ['12 GB / 256 GB', 20500]]),
  m('iqoo-z9s-pro', 'iqoo', 'iQOO Z9s Pro 5G', 'Z Series', false, [['8 GB / 128 GB', 15500], ['12 GB / 256 GB', 18000]]),
  m('iqoo-z9', 'iqoo', 'iQOO Z9 5G', 'Z Series', false, [['8 GB / 128 GB', 11800], ['8 GB / 256 GB', 13200]]),
  m('iqoo-z7-pro', 'iqoo', 'iQOO Z7 Pro 5G', 'Z Series', false, [['8 GB / 128 GB', 13000], ['8 GB / 256 GB', 14500]]),

  // OPPO
  m('oppo-reno-12-pro', 'oppo', 'OPPO Reno 12 Pro 5G', 'Reno Series', true, [['12 GB / 256 GB', 23500], ['12 GB / 512 GB', 26500]]),
  m('oppo-reno-12', 'oppo', 'OPPO Reno 12 5G', 'Reno Series', false, [['8 GB / 256 GB', 19500]]),
  m('oppo-reno-11-pro', 'oppo', 'OPPO Reno 11 Pro 5G', 'Reno Series', false, [['12 GB / 256 GB', 22000]]),
  m('oppo-reno-11', 'oppo', 'OPPO Reno 11 5G', 'Reno Series', false, [['8 GB / 128 GB', 16500], ['8 GB / 256 GB', 18000]]),
  m('oppo-f27-pro-plus', 'oppo', 'OPPO F27 Pro+ 5G', 'F Series', false, [['8 GB / 128 GB', 16500], ['8 GB / 256 GB', 18200]]),
  m('oppo-f25-pro', 'oppo', 'OPPO F25 Pro 5G', 'F Series', false, [['8 GB / 128 GB', 13500], ['8 GB / 256 GB', 15000]]),
  m('oppo-find-n3-flip', 'oppo', 'OPPO Find N3 Flip', 'Find Series', false, [['12 GB / 256 GB', 42000]]),
  m('oppo-a79', 'oppo', 'OPPO A79 5G', 'A Series', false, [['8 GB / 128 GB', 10500]]),

  // REALME
  m('realme-gt-6', 'realme', 'Realme GT 6 5G', 'GT Series', true, [['8 GB / 256 GB', 24000], ['12 GB / 256 GB', 26500], ['16 GB / 512 GB', 29500]]),
  m('realme-gt-6t', 'realme', 'Realme GT 6T 5G', 'GT Series', false, [['8 GB / 128 GB', 18500], ['8 GB / 256 GB', 20500], ['12 GB / 512 GB', 23500]]),
  m('realme-13-pro-plus', 'realme', 'Realme 13 Pro+ 5G', 'Number Series', true, [['8 GB / 256 GB', 21000], ['12 GB / 256 GB', 23000], ['12 GB / 512 GB', 25000]]),
  m('realme-12-pro-plus', 'realme', 'Realme 12 Pro+ 5G', 'Number Series', false, [['8 GB / 128 GB', 17500], ['8 GB / 256 GB', 19000], ['12 GB / 256 GB', 20500]]),
  m('realme-12-pro', 'realme', 'Realme 12 Pro 5G', 'Number Series', false, [['8 GB / 128 GB', 14500], ['8 GB / 256 GB', 16000]]),
  m('realme-11-pro-plus', 'realme', 'Realme 11 Pro+ 5G', 'Number Series', false, [['8 GB / 256 GB', 15500], ['12 GB / 256 GB', 17000]]),
  m('realme-narzo-70-pro', 'realme', 'Realme Narzo 70 Pro 5G', 'Narzo Series', false, [['8 GB / 128 GB', 11800], ['8 GB / 256 GB', 13200]]),
  m('realme-p1-pro', 'realme', 'Realme P1 Pro 5G', 'P Series', false, [['8 GB / 128 GB', 12000], ['8 GB / 256 GB', 13500]]),

  // POCO
  m('poco-f6', 'poco', 'POCO F6 5G', 'F Series', true, [['8 GB / 256 GB', 18500], ['12 GB / 256 GB', 20500], ['12 GB / 512 GB', 22500]]),
  m('poco-f5', 'poco', 'POCO F5 5G', 'F Series', false, [['8 GB / 256 GB', 15500], ['12 GB / 256 GB', 17500]]),
  m('poco-x6-pro', 'poco', 'POCO X6 Pro 5G', 'X Series', true, [['8 GB / 256 GB', 16500], ['12 GB / 512 GB', 19000]]),
  m('poco-x6', 'poco', 'POCO X6 5G', 'X Series', false, [['8 GB / 256 GB', 13000], ['12 GB / 512 GB', 15000]]),
  m('poco-x5-pro', 'poco', 'POCO X5 Pro 5G', 'X Series', false, [['6 GB / 128 GB', 11000], ['8 GB / 256 GB', 12800]]),
  m('poco-m6-pro', 'poco', 'POCO M6 Pro 5G', 'M Series', false, [['4 GB / 128 GB', 6500], ['6 GB / 128 GB', 7500], ['8 GB / 256 GB', 8800]]),

  // GOOGLE PIXEL
  m('pixel-9-pro-xl', 'google', 'Google Pixel 9 Pro XL', 'Pixel 9', false, [['16 GB / 256 GB', 76000], ['16 GB / 512 GB', 84000]]),
  m('pixel-9-pro', 'google', 'Google Pixel 9 Pro', 'Pixel 9', false, [['16 GB / 256 GB', 68000]]),
  m('pixel-9', 'google', 'Google Pixel 9', 'Pixel 9', true, [['12 GB / 256 GB', 51000]]),
  m('pixel-8-pro', 'google', 'Google Pixel 8 Pro', 'Pixel 8', false, [['12 GB / 128 GB', 47000], ['12 GB / 256 GB', 52000]]),
  m('pixel-8', 'google', 'Google Pixel 8', 'Pixel 8', true, [['8 GB / 128 GB', 33000], ['8 GB / 256 GB', 37000]]),
  m('pixel-8a', 'google', 'Google Pixel 8a', 'Pixel a-Series', false, [['8 GB / 128 GB', 27000], ['8 GB / 256 GB', 30000]]),
  m('pixel-7-pro', 'google', 'Google Pixel 7 Pro', 'Pixel 7', false, [['12 GB / 128 GB', 30000]]),
  m('pixel-7', 'google', 'Google Pixel 7', 'Pixel 7', false, [['8 GB / 128 GB', 22000]]),
  m('pixel-7a', 'google', 'Google Pixel 7a', 'Pixel a-Series', false, [['8 GB / 128 GB', 18000]]),

  // MOTOROLA
  m('moto-edge-50-ultra', 'motorola', 'Motorola Edge 50 Ultra', 'Edge Series', false, [['12 GB / 512 GB', 34000]]),
  m('moto-edge-50-pro', 'motorola', 'Motorola Edge 50 Pro', 'Edge Series', true, [['8 GB / 256 GB', 19500], ['12 GB / 256 GB', 22000]]),
  m('moto-edge-50-fusion', 'motorola', 'Motorola Edge 50 Fusion', 'Edge Series', false, [['8 GB / 128 GB', 14500], ['12 GB / 256 GB', 16800]]),
  m('moto-edge-40-neo', 'motorola', 'Motorola Edge 40 Neo', 'Edge Series', false, [['8 GB / 128 GB', 12500], ['12 GB / 256 GB', 14200]]),
  m('moto-razr-50-ultra', 'motorola', 'Motorola Razr 50 Ultra', 'Razr', false, [['12 GB / 512 GB', 54000]]),
  m('moto-g85', 'motorola', 'Motorola G85 5G', 'Moto G', false, [['8 GB / 128 GB', 11200], ['12 GB / 256 GB', 13000]]),
  m('moto-g64', 'motorola', 'Motorola G64 5G', 'Moto G', false, [['8 GB / 128 GB', 9200], ['12 GB / 256 GB', 10800]]),

  // NOTHING
  m('nothing-phone-2', 'nothing', 'Nothing Phone (2)', 'Flagship', true, [['8 GB / 128 GB', 21000], ['12 GB / 256 GB', 24000], ['12 GB / 512 GB', 27000]]),
  m('nothing-phone-2a-plus', 'nothing', 'Nothing Phone (2a) Plus', '2a Series', false, [['8 GB / 256 GB', 17500], ['12 GB / 256 GB', 19500]]),
  m('nothing-phone-2a', 'nothing', 'Nothing Phone (2a)', '2a Series', true, [['8 GB / 128 GB', 14500], ['8 GB / 256 GB', 16200], ['12 GB / 256 GB', 17800]]),
  m('nothing-phone-1', 'nothing', 'Nothing Phone (1)', 'Classic', false, [['8 GB / 128 GB', 13000], ['8 GB / 256 GB', 14800]]),
  m('cmf-phone-1', 'nothing', 'CMF Phone 1 by Nothing', 'CMF', false, [['6 GB / 128 GB', 10200], ['8 GB / 128 GB', 11500]]),

  // HONOR / TECNO / INFINIX
  m('honor-200-pro', 'honor', 'Honor 200 Pro 5G', 'Honor', false, [['12 GB / 512 GB', 31000]]),
  m('honor-200', 'honor', 'Honor 200 5G', 'Honor', false, [['8 GB / 256 GB', 19000], ['12 GB / 512 GB', 22000]]),
  m('tecno-camon-30', 'honor', 'Tecno Camon 30 5G', 'Tecno', false, [['8 GB / 256 GB', 13000], ['12 GB / 512 GB', 15500]]),
  m('infinix-gt-20-pro', 'honor', 'Infinix GT 20 Pro 5G', 'Infinix', false, [['8 GB / 256 GB', 14800], ['12 GB / 256 GB', 16500]]),
  m('infinix-note-40-pro', 'honor', 'Infinix Note 40 Pro 5G', 'Infinix', false, [['8 GB / 256 GB', 12800]]),
];
