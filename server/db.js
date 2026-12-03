import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createClient } from '@libsql/client';
import { INITIAL_BRANDS, INITIAL_MODELS, NANDED_LOCALITIES, PROMO_CODES } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

export function hashPassword(password) {
  return crypto.createHash('sha256').update(`npb-salt:${String(password)}`).digest('hex');
}

export const DEFAULT_OTP_CONFIG = {
  mode: process.env.OTP_MODE || 'fast2sms', // 'fast2sms' | 'msg91' | 'twilio' | 'email' | 'webhook'
  otpLength: 6,
  expiryMinutes: 10,
  resendCooldownSeconds: 30,
  requireOtpOnSignup: true,
  fast2smsApiKey: process.env.FAST2SMS_API_KEY || '',
  fast2smsRoute: process.env.FAST2SMS_ROUTE || 'q', // 'q' (Quick SMS) | 'otp' | 'dlt'
  fast2smsSenderId: process.env.FAST2SMS_SENDER_ID || '',
  fast2smsDltTemplateId: process.env.FAST2SMS_DLT_TEMPLATE_ID || '',
  msg91AuthKey: process.env.MSG91_AUTH_KEY || '',
  msg91TemplateId: process.env.MSG91_TEMPLATE_ID || '',
  twilioSid: process.env.TWILIO_ACCOUNT_SID || '',
  twilioToken: process.env.TWILIO_AUTH_TOKEN || '',
  twilioFrom: process.env.TWILIO_FROM || '',
  smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  smtpFromName: 'Nanded Phone Buyer',
  webhookUrl: process.env.OTP_WEBHOOK_URL || '',
  smsTemplate: 'Your Nanded Phone Buyer OTP is {{otp}}. Valid for {{minutes}} mins. Do not share with anyone.',
};

function createInitialDb() {
  const now = new Date();
  const hoursAgo = (h) => new Date(now.getTime() - h * 3600 * 1000).toISOString();

  return {
    counters: {
      customerSeq: 1003,
      orderSeq: 1004,
      quoteSeq: 201,
    },
    otpConfig: { ...DEFAULT_OTP_CONFIG },
    brands: INITIAL_BRANDS,
    models: INITIAL_MODELS,
    localities: NANDED_LOCALITIES,
    promoCodes: PROMO_CODES,
    users: [
      {
        id: 'ADMIN-NPB-01',
        role: 'admin',
        name: String(process.env.ADMIN_NAME || 'Umar (Nanded Admin)').trim(),
        phone: String(process.env.ADMIN_PHONE || '9999900000').replace(/\D/g, '').slice(-10) || '9999900000',
        email: String(process.env.ADMIN_EMAIL || 'admin@nandedphonebuyer.in').trim(),
        passwordHash: hashPassword(process.env.ADMIN_PASSWORD || 'admin123'),
        locality: 'Vazirabad',
        pincode: '431601',
        createdAt: hoursAgo(240),
      },
      {
        id: 'CUST-ND-1001',
        role: 'customer',
        name: 'Rahul Deshmukh',
        phone: '9823012345',
        email: 'rahul.deshmukh@example.com',
        passwordHash: hashPassword('password123'),
        locality: 'Vazirabad',
        pincode: '431601',
        createdAt: hoursAgo(120),
      },
      {
        id: 'CUST-ND-1002',
        role: 'customer',
        name: 'Sneha Kulkarni',
        phone: '9422178901',
        email: 'sneha.k@example.com',
        passwordHash: hashPassword('password123'),
        locality: 'CIDCO New Nanded',
        pincode: '431603',
        createdAt: hoursAgo(72),
      },
    ],
    savedQuotes: [
      {
        id: 'QTE-200',
        customerId: 'CUST-ND-1001',
        brandId: 'samsung',
        brandName: 'Samsung',
        modelId: 'galaxy-s23',
        modelName: 'Samsung Galaxy S23 5G',
        variantLabel: '8 GB / 256 GB',
        quotedPrice: 31800,
        condition: {
          turnsOn: true,
          callsWork: true,
          touchWorks: true,
          isOriginal: true,
          screenCondition: 'flawless',
          bodyCondition: 'minor_wear',
          issues: [],
          warranty: 'out_of_warranty',
          hasBox: true,
          hasCharger: true,
          hasBill: true,
        },
        expiresAt: new Date(now.getTime() + 7 * 24 * 3600 * 1000).toISOString(),
        createdAt: hoursAgo(12),
      },
    ],
    orders: [
      {
        id: 'NPB-2026-1001',
        customerId: 'CUST-ND-1001',
        customerName: 'Rahul Deshmukh',
        customerPhone: '9823012345',
        alternatePhone: '',
        brandId: 'apple',
        brandName: 'Apple',
        modelId: 'iphone-14',
        modelName: 'Apple iPhone 14',
        variantLabel: '128 GB',
        condition: {
          turnsOn: true,
          callsWork: true,
          touchWorks: true,
          isOriginal: true,
          screenCondition: 'flawless',
          bodyCondition: 'flawless',
          issues: [],
          warranty: 'out_of_warranty',
          hasBox: true,
          hasCharger: true,
          hasBill: true,
        },
        quotedPrice: 32500,
        finalPrice: 32500,
        breakdown: [
          { label: 'Apple iPhone 14 (128 GB) Base', amount: 32000, type: 'base' },
          { label: 'Out of Warranty (> 11 Months)', amount: -1600, type: 'deduction' },
          { label: 'Original IMEI-matching Box', amount: 650, type: 'bonus' },
          { label: 'Original Adapter & Cable', amount: 650, type: 'bonus' },
          { label: 'Valid GST Purchase Invoice', amount: 800, type: 'bonus' },
        ],
        promoApplied: null,
        pickup: {
          localityId: 'vazirabad',
          localityName: 'Vazirabad',
          pincode: '431601',
          addressLine: 'Flat 204, Sai Krupa Residency, Near Science College Road',
          landmark: 'Opp. Bank of Maharashtra',
          date: now.toISOString().slice(0, 10),
          slot: '01:00 PM – 04:00 PM',
        },
        payment: {
          mode: 'UPI',
          upiId: 'rahul.deshmukh@okicici',
          status: 'Pending',
          utrRef: '',
        },
        imei: '358920114488210',
        status: 'Agent Assigned',
        assignedAgent: { name: 'Amol Jadhav', phone: '9765411223' },
        adminNotes: 'Pickup confirmed with customer for afternoon slot.',
        timeline: [
          { status: 'Order Placed', note: 'Sell request created by Rahul Deshmukh', timestamp: hoursAgo(5), actor: 'Customer' },
          { status: 'Pickup Scheduled', note: 'Vazirabad (431601) express pickup confirmed', timestamp: hoursAgo(4.5), actor: 'System' },
          { status: 'Agent Assigned', note: 'Pickup technician Amol Jadhav assigned', timestamp: hoursAgo(2), actor: 'Admin' },
        ],
        createdAt: hoursAgo(5),
        updatedAt: hoursAgo(2),
      },
      {
        id: 'NPB-2026-1002',
        customerId: 'CUST-ND-1001',
        customerName: 'Rahul Deshmukh',
        customerPhone: '9823012345',
        alternatePhone: '',
        brandId: 'oneplus',
        brandName: 'OnePlus',
        modelId: 'oneplus-11r',
        modelName: 'OnePlus 11R 5G',
        variantLabel: '8 GB / 128 GB',
        condition: {
          turnsOn: true,
          callsWork: true,
          touchWorks: true,
          isOriginal: true,
          screenCondition: 'minor_scratches',
          bodyCondition: 'minor_wear',
          issues: [],
          warranty: 'out_of_warranty',
          hasBox: true,
          hasCharger: false,
          hasBill: true,
        },
        quotedPrice: 17300,
        finalPrice: 17300,
        breakdown: [
          { label: 'OnePlus 11R 5G (8 GB / 128 GB) Base', amount: 19500, type: 'base' },
        ],
        promoApplied: { code: 'WELCOME200', bonusAmount: 200, title: 'First-Time Seller Bonus' },
        pickup: {
          localityId: 'vip-road',
          localityName: 'VIP Road & Doctor Lane',
          pincode: '431601',
          addressLine: 'Shop 12, Yashwant Complex, VIP Road',
          landmark: 'Near Guru Govind Singh Ji Stadium',
          date: hoursAgo(72).slice(0, 10),
          slot: '10:00 AM – 01:00 PM',
        },
        payment: {
          mode: 'UPI',
          upiId: 'rahul.deshmukh@okicici',
          status: 'Paid',
          utrRef: 'UPI419088234512',
        },
        imei: '864219051234890',
        status: 'Completed',
        assignedAgent: { name: 'Rohan Shinde', phone: '9890233445' },
        adminNotes: 'Device verified clean, instant UPI paid on spot.',
        timeline: [
          { status: 'Order Placed', note: 'Sell request created', timestamp: hoursAgo(80), actor: 'Customer' },
          { status: 'Agent Assigned', note: 'Rohan Shinde assigned', timestamp: hoursAgo(76), actor: 'Admin' },
          { status: 'Device Inspected', note: '18-point QC passed on doorstep', timestamp: hoursAgo(72), actor: 'Agent' },
          { status: 'Payment Sent', note: '₹17,300 sent via UPI (UTR: UPI419088234512)', timestamp: hoursAgo(71.9), actor: 'Admin' },
          { status: 'Completed', note: 'Order completed & receipt issued', timestamp: hoursAgo(71.8), actor: 'Admin' },
        ],
        createdAt: hoursAgo(80),
        updatedAt: hoursAgo(71.8),
      },
      {
        id: 'NPB-2026-1003',
        customerId: 'CUST-ND-1002',
        customerName: 'Sneha Kulkarni',
        customerPhone: '9422178901',
        alternatePhone: '9422178900',
        brandId: 'apple',
        brandName: 'Apple',
        modelId: 'iphone-15',
        modelName: 'Apple iPhone 15',
        variantLabel: '128 GB',
        condition: {
          turnsOn: true,
          callsWork: true,
          touchWorks: true,
          isOriginal: true,
          screenCondition: 'flawless',
          bodyCondition: 'flawless',
          issues: [],
          warranty: '3_to_6m',
          hasBox: true,
          hasCharger: true,
          hasBill: true,
        },
        quotedPrice: 48600,
        finalPrice: 48600,
        breakdown: [
          { label: 'Apple iPhone 15 (128 GB) Base', amount: 43000, type: 'base' },
          { label: '3–6 Months Old (Brand Warranty)', amount: 2150, type: 'bonus' },
          { label: 'Original IMEI-matching Box', amount: 850, type: 'bonus' },
          { label: 'Original Adapter & Cable', amount: 850, type: 'bonus' },
          { label: 'Valid GST Purchase Invoice', amount: 1100, type: 'bonus' },
          { label: 'Promo (NANDED500)', amount: 500, type: 'bonus' },
        ],
        promoApplied: { code: 'NANDED500', bonusAmount: 500, title: 'Nanded Express Bonus' },
        pickup: {
          localityId: 'cidco',
          localityName: 'CIDCO New Nanded',
          pincode: '431603',
          addressLine: 'Plot 45, Sector N-6, CIDCO',
          landmark: 'Near Yashwant College Gate',
          date: now.toISOString().slice(0, 10),
          slot: '04:00 PM – 07:00 PM',
        },
        payment: {
          mode: 'IMPS',
          upiId: '',
          status: 'Pending',
          utrRef: '',
        },
        imei: '354128901122334',
        status: 'Order Placed',
        assignedAgent: null,
        adminNotes: '',
        timeline: [
          { status: 'Order Placed', note: 'Sell request created by Sneha Kulkarni', timestamp: hoursAgo(1), actor: 'Customer' },
        ],
        createdAt: hoursAgo(1),
        updatedAt: hoursAgo(1),
      },
    ],
  };
}

let dbCache = null;
let tursoClient = null;
let writeQueue = Promise.resolve();

const STATE_KEYS = [
  'counters',
  'otpConfig',
  'brands',
  'models',
  'localities',
  'promoCodes',
  'users',
  'savedQuotes',
  'orders',
];

export function getStorageMode() {
  return tursoClient ? 'turso' : 'local-json';
}

async function persistToTurso(data) {
  if (!tursoClient) return;
  const nowIso = new Date().toISOString();
  const stmts = STATE_KEYS.map((key) => ({
    sql: `INSERT INTO npb_state (key, value, updated_at) VALUES (?, ?, ?)
          ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    args: [key, JSON.stringify(data[key] ?? null), nowIso],
  }));
  await tursoClient.batch(stmts, 'write');
}

function syncEnvAdmin(data) {
  const envEmail = String(process.env.ADMIN_EMAIL || '').trim();
  const envPhone = String(process.env.ADMIN_PHONE || '').replace(/\D/g, '').slice(-10);
  const envPass = String(process.env.ADMIN_PASSWORD || '').trim();
  const envName = String(process.env.ADMIN_NAME || '').trim();
  if (!envEmail && !envPhone && !envPass && !envName) return false;

  const admin = data.users.find((u) => u.id === 'ADMIN-NPB-01' || u.role === 'admin');
  if (!admin) return false;

  let changed = false;
  if (envName && admin.name !== envName) {
    admin.name = envName;
    changed = true;
  }
  if (envEmail && admin.email !== envEmail) {
    admin.email = envEmail;
    changed = true;
  }
  if (envPhone && admin.phone !== envPhone) {
    admin.phone = envPhone;
    changed = true;
  }
  if (envPass) {
    const newHash = hashPassword(envPass);
    if (admin.passwordHash !== newHash) {
      admin.passwordHash = newHash;
      changed = true;
    }
  }
  return changed;
}

export async function initDb() {
  const tursoUrl = String(process.env.TURSO_DATABASE_URL || '').trim();
  if (tursoUrl) {
    tursoClient = createClient({
      url: tursoUrl,
      authToken: process.env.TURSO_AUTH_TOKEN || undefined,
    });
    await tursoClient.execute(`
      CREATE TABLE IF NOT EXISTS npb_state (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);
    const res = await tursoClient.execute('SELECT key, value FROM npb_state');
    if (res.rows.length > 0) {
      const seed = createInitialDb();
      const loaded = { ...seed };
      for (const row of res.rows) {
        try {
          loaded[row.key] = JSON.parse(row.value);
        } catch {
          // keep seed fallback for key
        }
      }
      const mergedCfg = { ...DEFAULT_OTP_CONFIG, ...(loaded.otpConfig || {}) };
      if (mergedCfg.mode === 'demo') mergedCfg.mode = 'fast2sms';
      loaded.otpConfig = mergedCfg;
      const adminChanged = syncEnvAdmin(loaded);
      dbCache = loaded;
      if (adminChanged) {
        await persistToTurso(dbCache);
      }
      return dbCache;
    }
    dbCache = createInitialDb();
    await persistToTurso(dbCache);
    return dbCache;
  }

  const local = loadDb();
  if (syncEnvAdmin(local)) {
    saveDb(local);
  }
  return local;
}

export function loadDb() {
  if (dbCache) return dbCache;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    dbCache = createInitialDb();
    saveDb(dbCache);
    return dbCache;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    dbCache = JSON.parse(raw);
    const mergedCfg = { ...DEFAULT_OTP_CONFIG, ...(dbCache.otpConfig || {}) };
    if (mergedCfg.mode === 'demo') mergedCfg.mode = 'fast2sms';
    dbCache.otpConfig = mergedCfg;
    return dbCache;
  } catch {
    dbCache = createInitialDb();
    saveDb(dbCache);
    return dbCache;
  }
}

export function saveDb(data = dbCache) {
  dbCache = data;
  if (tursoClient) {
    const snapshot = JSON.parse(JSON.stringify(data));
    writeQueue = writeQueue
      .then(() => persistToTurso(snapshot))
      .catch((err) => console.error('Turso sync error:', err.message));
    return;
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}
