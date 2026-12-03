import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';
import { initDb, loadDb, saveDb, getStorageMode, hashPassword, DEFAULT_OTP_CONFIG } from './db.js';
import { calculatePhoneQuote } from './pricing.js';
import { VALID_NANDED_PINCODES } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// In-memory sessions & OTP store (persisted user accounts live in db.json)
const sessions = new Map();
const otpStore = new Map(); // phone -> { otp, expiresAt }

function createSession(user) {
  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, { userId: user.id, role: user.role, createdAt: Date.now() });
  return token;
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

function getAuthUser(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  const db = loadDb();
  const user = db.users.find((u) => u.id === session.userId);
  return user || null;
}

function requireAuth(req, res, next) {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Please login to continue.' });
  }
  req.user = user;
  next();
}

function requireAdmin(req, res, next) {
  const user = getAuthUser(req);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  req.user = user;
  next();
}

function isValidNandedPincode(pincode) {
  const db = loadDb();
  const clean = String(pincode || '').trim();
  const fromLocality = db.localities.some((loc) => loc.active && loc.pincode === clean);
  return VALID_NANDED_PINCODES.includes(clean) || fromLocality;
}

// ==================== PUBLIC CATALOG & NANDED CHECK ====================

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'Nanded Phone Buyer API', city: 'Nanded Only', database: getStorageMode() });
});

app.get('/api/catalog', (req, res) => {
  const db = loadDb();
  res.json({
    brands: db.brands,
    models: db.models,
    localities: db.localities.filter((l) => l.active),
    promoCodes: db.promoCodes.filter((p) => p.active),
    validPincodes: Array.from(new Set([...VALID_NANDED_PINCODES, ...db.localities.filter((l) => l.active).map((l) => l.pincode)])),
  });
});

app.get('/api/nanded/check', (req, res) => {
  const db = loadDb();
  const pincode = String(req.query.pincode || '').trim();
  if (!/^\d{6}$/.test(pincode)) {
    return res.json({ serviceable: false, message: 'Enter a valid 6-digit Nanded PIN code (431601–431606).' });
  }
  const matches = db.localities.filter((l) => l.active && l.pincode === pincode);
  if (matches.length > 0 || VALID_NANDED_PINCODES.includes(pincode)) {
    return res.json({
      serviceable: true,
      pincode,
      localities: matches,
      message: `Yes! Free doorstep pickup available in Nanded (${pincode})${matches[0] ? ` — ${matches[0].pickupEta}` : ''}.`,
    });
  }
  return res.json({
    serviceable: false,
    pincode,
    message: `Sorry, ${pincode} is outside Nanded city limits. Nanded Phone Buyer currently serves Nanded only (431601–431606).`,
  });
});

// ==================== LIVE OTP ENGINE (SMS / EMAIL / WEBHOOK — NO DEMO) ====================

function generateNumericOtp(length = 6) {
  const len = Number(length) === 4 ? 4 : 6;
  const min = Math.pow(10, len - 1);
  const max = Math.pow(10, len) - 1;
  return String(crypto.randomInt(min, max + 1));
}

function isLiveOtpConfigured(cfg) {
  switch (cfg.mode) {
    case 'fast2sms':
      return Boolean(cfg.fast2smsApiKey);
    case 'msg91':
      return Boolean(cfg.msg91AuthKey && cfg.msg91TemplateId);
    case 'twilio':
      return Boolean(cfg.twilioSid && cfg.twilioToken && cfg.twilioFrom);
    case 'email':
      return Boolean(cfg.smtpHost && cfg.smtpUser && cfg.smtpPass);
    case 'webhook':
      return Boolean(cfg.webhookUrl);
    default:
      return false;
  }
}

async function dispatchOtp({ phone, email = '', purpose, payload = null }) {
  const db = loadDb();
  const cfg = { ...DEFAULT_OTP_CONFIG, ...(db.otpConfig || {}) };
  const target = cfg.mode === 'email' ? String(email || '').trim().toLowerCase() : phone;

  if (cfg.mode === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target)) {
    const err = new Error('Please enter a valid email address to receive your live OTP.');
    err.status = 400;
    throw err;
  }

  if (!isLiveOtpConfigured(cfg)) {
    const err = new Error(
      `Live OTP (${cfg.mode.toUpperCase()}) is not connected yet. Owner must enter live API/SMTP credentials in /npb-owner-portal → OTP Setup.`
    );
    err.status = 503;
    throw err;
  }

  const key = `${purpose}:${target}`;
  const existing = otpStore.get(key);
  const cooldownMs = Math.max(5, Number(cfg.resendCooldownSeconds || 30)) * 1000;

  if (existing && existing.lastSentAt && Date.now() - existing.lastSentAt < cooldownMs) {
    const waitSec = Math.ceil((cooldownMs - (Date.now() - existing.lastSentAt)) / 1000);
    const err = new Error(`Please wait ${waitSec}s before requesting another OTP.`);
    err.status = 429;
    throw err;
  }

  const otp = generateNumericOtp(cfg.otpLength);
  const expiryMinutes = Math.max(1, Number(cfg.expiryMinutes || 10));
  const textBody = String(cfg.smsTemplate || DEFAULT_OTP_CONFIG.smsTemplate)
    .replace(/\{\{otp\}\}/g, otp)
    .replace(/\{\{minutes\}\}/g, String(expiryMinutes));

  if (cfg.mode === 'fast2sms') {
    const route = ['q', 'otp', 'dlt'].includes(cfg.fast2smsRoute) ? cfg.fast2smsRoute : 'q';
    const bodyPayload =
      route === 'q'
        ? { route: 'q', message: textBody, language: 'english', flash: 0, numbers: phone }
        : route === 'dlt'
        ? {
            route: 'dlt',
            sender_id: cfg.fast2smsSenderId,
            message: cfg.fast2smsDltTemplateId,
            variables_values: otp,
            flash: 0,
            numbers: phone,
          }
        : { route: 'otp', variables_values: otp, numbers: phone };

    const smsRes = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: {
        authorization: cfg.fast2smsApiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bodyPayload),
    });
    const smsJson = await smsRes.json().catch(() => ({}));
    if (!smsRes.ok || smsJson.return === false) {
      throw new Error(smsJson.message?.[0] || smsJson.message || 'Fast2SMS failed to send live OTP.');
    }
  } else if (cfg.mode === 'msg91') {
    const msgRes = await fetch('https://control.msg91.com/api/v5/otp', {
      method: 'POST',
      headers: {
        authkey: cfg.msg91AuthKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        template_id: cfg.msg91TemplateId,
        mobile: `91${phone}`,
        otp,
      }),
    });
    const msgJson = await msgRes.json().catch(() => ({}));
    if (!msgRes.ok || msgJson.type === 'error') {
      throw new Error(msgJson.message || 'MSG91 failed to send live OTP.');
    }
  } else if (cfg.mode === 'twilio') {
    const auth = Buffer.from(`${cfg.twilioSid}:${cfg.twilioToken}`).toString('base64');
    const form = new URLSearchParams({
      To: `+91${phone}`,
      From: cfg.twilioFrom,
      Body: textBody,
    });
    const twRes = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${cfg.twilioSid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
    });
    if (!twRes.ok) {
      const twErr = await twRes.json().catch(() => ({}));
      throw new Error(twErr.message || 'Twilio failed to send live SMS OTP.');
    }
  } else if (cfg.mode === 'email') {
    const port = Number(cfg.smtpPort || 587);
    const transporter = nodemailer.createTransport({
      host: cfg.smtpHost || 'smtp.gmail.com',
      port,
      secure: port === 465,
      auth: {
        user: cfg.smtpUser,
        pass: cfg.smtpPass,
      },
    });
    await transporter.sendMail({
      from: `"${cfg.smtpFromName || 'Nanded Phone Buyer'}" <${cfg.smtpUser}>`,
      to: target,
      subject: `${otp} is your Nanded Phone Buyer Verification OTP`,
      text: textBody,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;">
          <h2 style="margin:0 0 8px;color:#0f172a;">Nanded Phone Buyer</h2>
          <p style="color:#475569;font-size:14px;margin:0 0 18px;">Use this one-time verification code to complete your ${purpose} verification:</p>
          <div style="font-size:32px;font-weight:800;letter-spacing:6px;color:#0f766e;background:#f0fdfa;padding:16px;text-align:center;border-radius:12px;border:1px solid #99f6e4;">
            ${otp}
          </div>
          <p style="color:#64748b;font-size:12px;margin:16px 0 0;">Valid for ${expiryMinutes} minutes. Never share this code with anyone.</p>
        </div>
      `,
    });
  } else if (cfg.mode === 'webhook') {
    const whRes = await fetch(cfg.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: `+91${phone}`, rawPhone: phone, email: target, otp, purpose, message: textBody }),
    });
    if (!whRes.ok) {
      throw new Error(`OTP webhook returned HTTP ${whRes.status}.`);
    }
  }

  otpStore.set(key, {
    otp,
    purpose,
    payload,
    attempts: 0,
    lastSentAt: Date.now(),
    expiresAt: Date.now() + expiryMinutes * 60 * 1000,
  });

  return {
    sent: true,
    phone,
    email: cfg.mode === 'email' ? target : undefined,
    otpLength: Number(cfg.otpLength) === 4 ? 4 : 6,
    expiryMinutes,
    resendCooldownSeconds: Math.max(5, Number(cfg.resendCooldownSeconds || 30)),
    mode: cfg.mode,
    message:
      cfg.mode === 'email'
        ? `Live verification OTP sent to ${target}.`
        : `Live SMS OTP sent to +91 ${phone}.`,
  };
}

function verifyStoredOtp({ phone, email = '', purpose, otp }) {
  const db = loadDb();
  const cfg = { ...DEFAULT_OTP_CONFIG, ...(db.otpConfig || {}) };
  const target = cfg.mode === 'email' && email ? String(email).trim().toLowerCase() : phone;
  const cleanOtp = String(otp || '').trim();
  const key = `${purpose}:${target}`;
  const record = otpStore.get(key);

  if (!record) {
    return { ok: false, error: 'No active OTP found. Please request a new OTP.' };
  }
  if (record.expiresAt <= Date.now()) {
    otpStore.delete(key);
    return { ok: false, error: 'OTP has expired. Please request a new OTP.' };
  }
  if (record.attempts >= 5) {
    otpStore.delete(key);
    return { ok: false, error: 'Too many invalid attempts. Please request a new OTP.' };
  }
  if (record.otp !== cleanOtp) {
    record.attempts += 1;
    return { ok: false, error: `Invalid OTP (${5 - record.attempts} attempts remaining).` };
  }

  const savedPayload = record.payload || null;
  otpStore.delete(key);
  return { ok: true, payload: savedPayload };
}

app.get('/api/auth/otp-settings', (req, res) => {
  const db = loadDb();
  const cfg = { ...DEFAULT_OTP_CONFIG, ...(db.otpConfig || {}) };
  res.json({
    mode: cfg.mode,
    channel: cfg.mode === 'email' ? 'email' : 'sms',
    configured: isLiveOtpConfigured(cfg),
    otpLength: Number(cfg.otpLength) === 4 ? 4 : 6,
    expiryMinutes: Number(cfg.expiryMinutes || 10),
    resendCooldownSeconds: Number(cfg.resendCooldownSeconds || 30),
    requireOtpOnSignup: cfg.requireOtpOnSignup !== false,
  });
});

app.post('/api/auth/send-otp', async (req, res) => {
  const db = loadDb();
  const cfg = { ...DEFAULT_OTP_CONFIG, ...(db.otpConfig || {}) };
  const phone = String(req.body.phone || '').replace(/\D/g, '').slice(-10);
  const email = String(req.body.email || '').trim().toLowerCase();

  if (cfg.mode === 'email') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
  } else if (!/^[6-9]\d{9}$/.test(phone)) {
    return res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
  }

  try {
    const existing =
      cfg.mode === 'email'
        ? db.users.find((u) => u.email?.toLowerCase() === email && u.role === 'customer')
        : db.users.find((u) => u.phone === phone && u.role === 'customer');
    const result = await dispatchOtp({ phone, email, purpose: 'login' });
    res.json({
      ...result,
      isNewCustomer: !existing,
    });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.post('/api/auth/verify-otp', (req, res) => {
  const db = loadDb();
  const cfg = { ...DEFAULT_OTP_CONFIG, ...(db.otpConfig || {}) };
  const phone = String(req.body.phone || '').replace(/\D/g, '').slice(-10);
  const email = String(req.body.email || '').trim().toLowerCase();
  const otp = String(req.body.otp || '').trim();
  const name = String(req.body.name || '').trim();
  const locality = String(req.body.locality || 'Vazirabad').trim();
  const pincode = String(req.body.pincode || '431601').trim();

  if (cfg.mode !== 'email' && !/^[6-9]\d{9}$/.test(phone)) {
    return res.status(400).json({ error: 'Invalid 10-digit mobile number.' });
  }

  const check = verifyStoredOtp({ phone, email, purpose: 'login', otp });
  if (!check.ok) {
    return res.status(400).json({ error: check.error });
  }

  let user =
    cfg.mode === 'email'
      ? db.users.find((u) => u.email?.toLowerCase() === email)
      : db.users.find((u) => u.phone === phone);

  if (!user) {
    if (!name) {
      return res.status(400).json({ error: 'Please enter your full name to create your Customer ID.' });
    }
    if (cfg.mode === 'email' && !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ error: 'Please provide your 10-digit Nanded mobile number for pickup updates.' });
    }
    const nextId = `CUST-ND-${db.counters.customerSeq++}`;
    user = {
      id: nextId,
      role: 'customer',
      name,
      phone,
      email,
      passwordHash: hashPassword(req.body.password || crypto.randomBytes(12).toString('hex')),
      locality,
      pincode: isValidNandedPincode(pincode) ? pincode : '431601',
      phoneVerified: cfg.mode !== 'email',
      emailVerified: cfg.mode === 'email',
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    saveDb(db);
  } else if (user.role === 'customer') {
    if (cfg.mode === 'email') user.emailVerified = true;
    else user.phoneVerified = true;
    if (name) user.name = name;
    saveDb(db);
  }

  const token = createSession(user);
  res.json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/register', async (req, res) => {
  const name = String(req.body.name || '').trim();
  const phone = String(req.body.phone || '').replace(/\D/g, '').slice(-10);
  const password = String(req.body.password || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const locality = String(req.body.locality || 'Vazirabad').trim();
  const pincode = String(req.body.pincode || '431601').trim();

  if (!name || name.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name.' });
  }
  if (!/^[6-9]\d{9}$/.test(phone)) {
    return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
  }
  if (password.length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters.' });
  }

  const db = loadDb();
  if (db.users.some((u) => u.phone === phone)) {
    return res.status(409).json({ error: 'Mobile number already registered. Please login or use Forgot Password.' });
  }

  const cfg = { ...DEFAULT_OTP_CONFIG, ...(db.otpConfig || {}) };
  if (cfg.mode === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Email address is required because live OTP is configured via Email.' });
  }

  if (cfg.requireOtpOnSignup !== false) {
    try {
      const pendingPayload = {
        name,
        phone,
        email,
        passwordHash: hashPassword(password),
        locality,
        pincode: isValidNandedPincode(pincode) ? pincode : '431601',
      };
      const result = await dispatchOtp({ phone, email, purpose: 'signup', payload: pendingPayload });
      return res.json({
        requiresOtp: true,
        ...result,
      });
    } catch (err) {
      return res.status(err.status || 500).json({ error: err.message });
    }
  }

  const nextId = `CUST-ND-${db.counters.customerSeq++}`;
  const user = {
    id: nextId,
    role: 'customer',
    name,
    phone,
    email,
    passwordHash: hashPassword(password),
    locality,
    pincode: isValidNandedPincode(pincode) ? pincode : '431601',
    phoneVerified: false,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  saveDb(db);

  const token = createSession(user);
  res.status(201).json({ requiresOtp: false, token, user: sanitizeUser(user) });
});

app.post('/api/auth/signup/verify-otp', (req, res) => {
  const phone = String(req.body.phone || '').replace(/\D/g, '').slice(-10);
  const email = String(req.body.email || '').trim().toLowerCase();
  const otp = String(req.body.otp || '').trim();
  if (!/^[6-9]\d{9}$/.test(phone)) {
    return res.status(400).json({ error: 'Invalid 10-digit mobile number.' });
  }

  const check = verifyStoredOtp({ phone, email, purpose: 'signup', otp });
  if (!check.ok) {
    return res.status(400).json({ error: check.error });
  }

  const pending = check.payload;
  const db = loadDb();
  if (db.users.some((u) => u.phone === phone)) {
    return res.status(409).json({ error: 'Mobile number is already registered. Please login.' });
  }

  const name = String(pending?.name || req.body.name || '').trim();
  const passwordHash = pending?.passwordHash;
  if (!name || !passwordHash) {
    return res.status(400).json({ error: 'Signup session expired. Please submit signup form again.' });
  }

  const nextId = `CUST-ND-${db.counters.customerSeq++}`;
  const user = {
    id: nextId,
    role: 'customer',
    name,
    phone,
    email: pending?.email || email,
    passwordHash,
    locality: pending?.locality || String(req.body.locality || 'Vazirabad').trim(),
    pincode: pending?.pincode || '431601',
    phoneVerified: true,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  saveDb(db);

  const token = createSession(user);
  res.status(201).json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/forgot-password/send-otp', async (req, res) => {
  const identifier = String(req.body.identifier || req.body.phone || '').trim();
  const cleanPhone = identifier.replace(/\D/g, '').slice(-10);
  const db = loadDb();
  const cfg = { ...DEFAULT_OTP_CONFIG, ...(db.otpConfig || {}) };

  const user = db.users.find(
    (u) =>
      u.role === 'customer' &&
      (u.phone === cleanPhone ||
        u.id.toLowerCase() === identifier.toLowerCase() ||
        (u.email && u.email.toLowerCase() === identifier.toLowerCase()))
  );

  if (!user) {
    return res.status(404).json({ error: 'No customer account found with that Mobile Number / Customer ID / Email.' });
  }

  if (cfg.mode === 'email' && !user.email) {
    return res.status(400).json({ error: 'This customer account has no email address on file for Email OTP.' });
  }

  try {
    const result = await dispatchOtp({
      phone: user.phone,
      email: user.email || '',
      purpose: 'forgot',
      payload: { userId: user.id },
    });
    res.json({
      ...result,
      maskedTarget: cfg.mode === 'email' ? user.email : `******${user.phone.slice(-4)}`,
      customerId: user.id,
    });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.post('/api/auth/forgot-password/reset', (req, res) => {
  const phone = String(req.body.phone || '').replace(/\D/g, '').slice(-10);
  const email = String(req.body.email || '').trim().toLowerCase();
  const otp = String(req.body.otp || '').trim();
  const newPassword = String(req.body.newPassword || '').trim();

  if (!/^[6-9]\d{9}$/.test(phone) && !email) {
    return res.status(400).json({ error: 'Invalid account identifier.' });
  }
  if (newPassword.length < 4) {
    return res.status(400).json({ error: 'New password must be at least 4 characters.' });
  }

  const check = verifyStoredOtp({ phone, email, purpose: 'forgot', otp });
  if (!check.ok) {
    return res.status(400).json({ error: check.error });
  }

  const db = loadDb();
  const user = db.users.find((u) => u.role === 'customer' && (u.phone === phone || (email && u.email?.toLowerCase() === email)));
  if (!user) {
    return res.status(404).json({ error: 'Customer account not found.' });
  }

  user.passwordHash = hashPassword(newPassword);
  user.phoneVerified = true;
  saveDb(db);

  const token = createSession(user);
  res.json({
    token,
    user: sanitizeUser(user),
    message: 'Password updated successfully!',
  });
});

app.post('/api/auth/login', (req, res) => {
  const identifier = String(req.body.identifier || req.body.phone || '').trim();
  const password = String(req.body.password || '');
  const db = loadDb();
  const cleanPhone = identifier.replace(/\D/g, '').slice(-10);

  const user = db.users.find(
    (u) =>
      u.phone === cleanPhone ||
      u.id.toLowerCase() === identifier.toLowerCase() ||
      (u.email && u.email.toLowerCase() === identifier.toLowerCase())
  );

  if (!user || user.passwordHash !== hashPassword(password)) {
    return res.status(401).json({ error: 'Invalid credentials. Check phone/email/Customer ID and password.' });
  }

  const token = createSession(user);
  res.json({ token, user: sanitizeUser(user) });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

app.post('/api/auth/logout', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (token) sessions.delete(token);
  res.json({ ok: true });
});

// ==================== QUOTE PREVIEW (LOCKED) & REVEAL (LOGIN REQUIRED) ====================

app.post('/api/quote/preview', (req, res) => {
  const db = loadDb();
  const { modelId, variantLabel, condition } = req.body;
  const model = db.models.find((m) => m.id === modelId);
  if (!model) return res.status(404).json({ error: 'Phone model not found.' });

  const result = calculatePhoneQuote({ model, variantLabel, condition, promoList: db.promoCodes });
  if (!result.eligible) {
    return res.json({ eligible: false, locked: false, reason: result.reason });
  }

  const authUser = getAuthUser(req);
  if (authUser) {
    return res.json({
      eligible: true,
      locked: false,
      ...result,
    });
  }

  // Cashify-style: Do NOT expose exact price until user logs in!
  return res.json({
    eligible: true,
    locked: true,
    modelName: model.name,
    variantLabel: result.variantLabel,
    message: 'Evaluation complete! Login with your mobile number to reveal your exact Nanded offer price.',
  });
});

app.post('/api/quote/reveal', requireAuth, (req, res) => {
  const db = loadDb();
  const { modelId, variantLabel, condition, promoCode, saveToProfile } = req.body;
  const model = db.models.find((m) => m.id === modelId);
  if (!model) return res.status(404).json({ error: 'Phone model not found.' });

  const result = calculatePhoneQuote({ model, variantLabel, condition, promoCode, promoList: db.promoCodes });
  if (!result.eligible) {
    return res.json({ eligible: false, reason: result.reason });
  }

  let savedQuote = null;
  if (saveToProfile) {
    const brand = db.brands.find((b) => b.id === model.brandId);
    savedQuote = {
      id: `QTE-${db.counters.quoteSeq++}`,
      customerId: req.user.id,
      brandId: model.brandId,
      brandName: brand ? brand.name : model.brandId,
      modelId: model.id,
      modelName: model.name,
      variantLabel: result.variantLabel,
      quotedPrice: result.finalPrice,
      condition,
      expiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    };
    db.savedQuotes.unshift(savedQuote);
    saveDb(db);
  }

  res.json({
    eligible: true,
    locked: false,
    ...result,
    savedQuote,
  });
});

// ==================== CUSTOMER SAVED QUOTES & ORDERS ====================

app.get('/api/customer/dashboard', requireAuth, (req, res) => {
  const db = loadDb();
  const orders = db.orders
    .filter((o) => o.customerId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const savedQuotes = db.savedQuotes
    .filter((q) => q.customerId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({
    customer: sanitizeUser(req.user),
    orders,
    savedQuotes,
  });
});

app.delete('/api/customer/quotes/:id', requireAuth, (req, res) => {
  const db = loadDb();
  const idx = db.savedQuotes.findIndex((q) => q.id === req.params.id && q.customerId === req.user.id);
  if (idx === -1) return res.status(404).json({ error: 'Saved quote not found.' });
  db.savedQuotes.splice(idx, 1);
  saveDb(db);
  res.json({ ok: true });
});

app.post('/api/orders', requireAuth, (req, res) => {
  const db = loadDb();
  const { modelId, variantLabel, condition, promoCode, pickup, payment, imei, customerName, customerPhone, alternatePhone } = req.body;

  const model = db.models.find((m) => m.id === modelId);
  if (!model) return res.status(404).json({ error: 'Selected phone model not found.' });

  const brand = db.brands.find((b) => b.id === model.brandId);
  const quote = calculatePhoneQuote({ model, variantLabel, condition, promoCode, promoList: db.promoCodes });
  if (!quote.eligible) {
    return res.status(400).json({ error: quote.reason });
  }

  if (!pickup || !pickup.addressLine || !pickup.pincode || !pickup.date || !pickup.slot) {
    return res.status(400).json({ error: 'Please complete all Nanded pickup address, date, and time slot fields.' });
  }
  if (!isValidNandedPincode(pickup.pincode)) {
    return res.status(400).json({
      error: `PIN code ${pickup.pincode} is not serviceable. Pickup is available in Nanded city only (431601–431606).`,
    });
  }

  const localityObj = db.localities.find((l) => l.id === pickup.localityId || l.pincode === pickup.pincode);
  const nowIso = new Date().toISOString();
  const orderId = `NPB-2026-${db.counters.orderSeq++}`;

  const order = {
    id: orderId,
    customerId: req.user.id,
    customerName: String(customerName || req.user.name).trim(),
    customerPhone: String(customerPhone || req.user.phone).trim(),
    alternatePhone: String(alternatePhone || '').trim(),
    brandId: model.brandId,
    brandName: brand ? brand.name : model.brandId,
    modelId: model.id,
    modelName: model.name,
    variantLabel: quote.variantLabel,
    condition,
    quotedPrice: quote.finalPrice,
    finalPrice: quote.finalPrice,
    breakdown: quote.breakdown,
    promoApplied: quote.promoApplied,
    pickup: {
      localityId: localityObj ? localityObj.id : 'nanded-other',
      localityName: pickup.localityName || (localityObj ? localityObj.name : 'Nanded City'),
      pincode: String(pickup.pincode).trim(),
      addressLine: String(pickup.addressLine).trim(),
      landmark: String(pickup.landmark || '').trim(),
      date: pickup.date,
      slot: pickup.slot,
    },
    payment: {
      mode: payment?.mode || 'UPI',
      upiId: String(payment?.upiId || '').trim(),
      bankDetails: String(payment?.bankDetails || '').trim(),
      status: 'Pending',
      utrRef: '',
    },
    imei: String(imei || '').trim(),
    status: 'Order Placed',
    assignedAgent: null,
    adminNotes: '',
    customerPriceAccepted: true,
    timeline: [
      {
        status: 'Order Placed',
        note: `Sell order placed under Customer ID ${req.user.id} for ${pickup.localityName || 'Nanded'} (${pickup.pincode})`,
        timestamp: nowIso,
        actor: 'Customer',
      },
    ],
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  db.orders.unshift(order);
  saveDb(db);
  res.status(201).json({ order });
});

app.post('/api/orders/:id/cancel', requireAuth, (req, res) => {
  const db = loadDb();
  const order = db.orders.find((o) => o.id === req.params.id && o.customerId === req.user.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  if (['Completed', 'Payment Sent', 'Cancelled'].includes(order.status)) {
    return res.status(400).json({ error: `Cannot cancel an order in '${order.status}' state.` });
  }
  const nowIso = new Date().toISOString();
  order.status = 'Cancelled';
  order.updatedAt = nowIso;
  order.timeline.push({
    status: 'Cancelled',
    note: req.body.reason || 'Cancelled by customer from dashboard',
    timestamp: nowIso,
    actor: 'Customer',
  });
  saveDb(db);
  res.json({ order });
});

app.post('/api/orders/:id/respond-price', requireAuth, (req, res) => {
  const db = loadDb();
  const order = db.orders.find((o) => o.id === req.params.id && o.customerId === req.user.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  if (order.status !== 'Price Revised') {
    return res.status(400).json({ error: 'No revised price pending approval.' });
  }
  const accept = Boolean(req.body.accept);
  const nowIso = new Date().toISOString();
  if (accept) {
    order.customerPriceAccepted = true;
    order.status = 'Device Inspected';
    order.timeline.push({
      status: 'Device Inspected',
      note: `Customer accepted revised offer of ₹${order.finalPrice.toLocaleString('en-IN')}`,
      timestamp: nowIso,
      actor: 'Customer',
    });
  } else {
    order.customerPriceAccepted = false;
    order.status = 'Cancelled';
    order.timeline.push({
      status: 'Cancelled',
      note: 'Customer declined revised inspection offer',
      timestamp: nowIso,
      actor: 'Customer',
    });
  }
  order.updatedAt = nowIso;
  saveDb(db);
  res.json({ order });
});

// ==================== ADMIN PANEL APIs ====================

app.get('/api/admin/overview', requireAdmin, (req, res) => {
  const db = loadDb();
  const orders = db.orders;
  const totalOrders = orders.length;
  const completedOrders = orders.filter((o) => o.status === 'Completed');
  const activeOrders = orders.filter((o) => !['Completed', 'Cancelled'].includes(o.status));
  const totalPayout = completedOrders.reduce((sum, o) => sum + Number(o.finalPrice || 0), 0);
  const pipelineValue = activeOrders.reduce((sum, o) => sum + Number(o.finalPrice || 0), 0);

  const localityBreakdown = {};
  for (const o of orders) {
    const loc = o.pickup?.localityName || 'Nanded';
    localityBreakdown[loc] = (localityBreakdown[loc] || 0) + 1;
  }

  res.json({
    stats: {
      totalOrders,
      activeOrdersCount: activeOrders.length,
      completedCount: completedOrders.length,
      cancelledCount: orders.filter((o) => o.status === 'Cancelled').length,
      totalPayout,
      pipelineValue,
      totalCustomers: db.users.filter((u) => u.role === 'customer').length,
      totalBrands: db.brands.length,
      totalModels: db.models.length,
    },
    localityBreakdown,
    orders: [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    customers: db.users.filter((u) => u.role === 'customer').map(sanitizeUser),
    brands: db.brands,
    models: db.models,
    localities: db.localities,
    promoCodes: db.promoCodes,
    otpConfig: { ...DEFAULT_OTP_CONFIG, ...(db.otpConfig || {}) },
  });
});

app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const db = loadDb();
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  const { status, agentName, agentPhone, finalPrice, adminNotes, paymentStatus, utrRef, note } = req.body;
  const nowIso = new Date().toISOString();
  const changes = [];

  if (agentName !== undefined || agentPhone !== undefined) {
    order.assignedAgent = agentName
      ? { name: String(agentName).trim(), phone: String(agentPhone || '').trim() }
      : null;
    if (agentName) changes.push(`Agent ${agentName} assigned`);
  }

  if (finalPrice !== undefined && Number(finalPrice) > 0 && Number(finalPrice) !== order.finalPrice) {
    order.finalPrice = Number(finalPrice);
    changes.push(`Final inspected price set to ₹${order.finalPrice.toLocaleString('en-IN')}`);
  }

  if (adminNotes !== undefined) {
    order.adminNotes = String(adminNotes);
  }

  if (paymentStatus !== undefined) {
    order.payment.status = paymentStatus;
  }
  if (utrRef !== undefined) {
    order.payment.utrRef = String(utrRef).trim();
  }

  if (status && status !== order.status) {
    order.status = status;
    if (status === 'Payment Sent' || status === 'Completed') {
      order.payment.status = 'Paid';
    }
    order.timeline.push({
      status,
      note: note || changes.join(' • ') || `Status updated to ${status} by Admin`,
      timestamp: nowIso,
      actor: 'Admin',
    });
  } else if (changes.length > 0 || note) {
    order.timeline.push({
      status: order.status,
      note: note || changes.join(' • '),
      timestamp: nowIso,
      actor: 'Admin',
    });
  }

  order.updatedAt = nowIso;
  saveDb(db);
  res.json({ order });
});

app.post('/api/admin/brands', requireAdmin, (req, res) => {
  const db = loadDb();
  const name = String(req.body.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Brand name is required.' });
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (db.brands.some((b) => b.id === id)) {
    return res.status(409).json({ error: 'Brand already exists.' });
  }
  const brand = {
    id,
    name,
    slug: id,
    color: req.body.color || '#0F172A',
    accent: req.body.accent || '#42C8B7',
    tagline: req.body.tagline || `${name} Smartphones`,
    popular: Boolean(req.body.popular),
  };
  db.brands.push(brand);
  saveDb(db);
  res.status(201).json({ brand });
});

app.post('/api/admin/models', requireAdmin, (req, res) => {
  const db = loadDb();
  const { brandId, name, series, popular, variants } = req.body;
  if (!brandId || !name || !Array.isArray(variants) || variants.length === 0) {
    return res.status(400).json({ error: 'Brand, model name, and at least one variant with price are required.' });
  }
  const id = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString().slice(-4);
  const model = {
    id,
    brandId,
    name: String(name).trim(),
    series: String(series || 'Standard Series').trim(),
    popular: Boolean(popular),
    variants: variants.map((v) => ({ label: String(v.label).trim(), basePrice: Number(v.basePrice) })),
  };
  db.models.unshift(model);
  saveDb(db);
  res.status(201).json({ model });
});

app.patch('/api/admin/models/:id', requireAdmin, (req, res) => {
  const db = loadDb();
  const model = db.models.find((m) => m.id === req.params.id);
  if (!model) return res.status(404).json({ error: 'Model not found.' });
  if (req.body.name) model.name = String(req.body.name).trim();
  if (req.body.series) model.series = String(req.body.series).trim();
  if (req.body.popular !== undefined) model.popular = Boolean(req.body.popular);
  if (Array.isArray(req.body.variants) && req.body.variants.length > 0) {
    model.variants = req.body.variants.map((v) => ({ label: String(v.label).trim(), basePrice: Number(v.basePrice) }));
  }
  saveDb(db);
  res.json({ model });
});

app.delete('/api/admin/models/:id', requireAdmin, (req, res) => {
  const db = loadDb();
  const idx = db.models.findIndex((m) => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Model not found.' });
  db.models.splice(idx, 1);
  saveDb(db);
  res.json({ ok: true });
});

app.post('/api/admin/promos', requireAdmin, (req, res) => {
  const db = loadDb();
  const code = String(req.body.code || '').trim().toUpperCase();
  if (!code) return res.status(400).json({ error: 'Promo code is required.' });
  if (db.promoCodes.some((p) => p.code === code)) {
    return res.status(409).json({ error: 'Promo code already exists.' });
  }
  const promo = {
    code,
    title: String(req.body.title || code).trim(),
    description: String(req.body.description || 'Special Nanded Seller Bonus').trim(),
    bonusAmount: Number(req.body.bonusAmount || 250),
    minValue: Number(req.body.minValue || 5000),
    active: true,
  };
  db.promoCodes.push(promo);
  saveDb(db);
  res.status(201).json({ promo });
});

app.patch('/api/admin/promos/:code', requireAdmin, (req, res) => {
  const db = loadDb();
  const promo = db.promoCodes.find((p) => p.code === req.params.code);
  if (!promo) return res.status(404).json({ error: 'Promo not found.' });
  promo.active = !promo.active;
  saveDb(db);
  res.json({ promo });
});

app.post('/api/admin/change-password', requireAdmin, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || String(newPassword).length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }
  const db = loadDb();
  const adminUser = db.users.find((u) => u.id === req.user.id && u.role === 'admin');
  if (!adminUser || adminUser.passwordHash !== hashPassword(currentPassword)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }
  adminUser.passwordHash = hashPassword(newPassword);
  saveDb(db);
  res.json({ ok: true, message: 'Admin password updated successfully.' });
});

app.put('/api/admin/otp-config', requireAdmin, (req, res) => {
  const db = loadDb();
  const body = req.body || {};
  const allowedModes = ['fast2sms', 'msg91', 'twilio', 'email', 'webhook'];
  const mode = allowedModes.includes(body.mode) ? body.mode : 'fast2sms';

  db.otpConfig = {
    ...DEFAULT_OTP_CONFIG,
    ...(db.otpConfig || {}),
    mode,
    otpLength: Number(body.otpLength) === 4 ? 4 : 6,
    expiryMinutes: Math.min(60, Math.max(1, Number(body.expiryMinutes || 10))),
    resendCooldownSeconds: Math.min(180, Math.max(5, Number(body.resendCooldownSeconds || 30))),
    requireOtpOnSignup: Boolean(body.requireOtpOnSignup),
    fast2smsApiKey: String(body.fast2smsApiKey || '').trim(),
    fast2smsRoute: ['q', 'otp', 'dlt'].includes(body.fast2smsRoute) ? body.fast2smsRoute : 'q',
    fast2smsSenderId: String(body.fast2smsSenderId || '').trim(),
    fast2smsDltTemplateId: String(body.fast2smsDltTemplateId || '').trim(),
    msg91AuthKey: String(body.msg91AuthKey || '').trim(),
    msg91TemplateId: String(body.msg91TemplateId || '').trim(),
    twilioSid: String(body.twilioSid || '').trim(),
    twilioToken: String(body.twilioToken || '').trim(),
    twilioFrom: String(body.twilioFrom || '').trim(),
    smtpHost: String(body.smtpHost || 'smtp.gmail.com').trim(),
    smtpPort: Number(body.smtpPort || 587),
    smtpUser: String(body.smtpUser || '').trim(),
    smtpPass: String(body.smtpPass || '').trim(),
    smtpFromName: String(body.smtpFromName || 'Nanded Phone Buyer').trim(),
    webhookUrl: String(body.webhookUrl || '').trim(),
    smsTemplate: String(body.smsTemplate || DEFAULT_OTP_CONFIG.smsTemplate).trim(),
  };
  saveDb(db);
  res.json({
    otpConfig: db.otpConfig,
    configured: isLiveOtpConfigured(db.otpConfig),
    message: 'Live OTP configuration saved.',
  });
});

app.post('/api/admin/otp-test', requireAdmin, async (req, res) => {
  const db = loadDb();
  const cfg = { ...DEFAULT_OTP_CONFIG, ...(db.otpConfig || {}) };
  const phone = String(req.body.phone || '').replace(/\D/g, '').slice(-10);
  const email = String(req.body.email || '').trim().toLowerCase();

  if (cfg.mode === 'email') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Enter a valid email address to send a live test OTP.' });
    }
  } else if (!/^[6-9]\d{9}$/.test(phone)) {
    return res.status(400).json({ error: 'Enter a valid 10-digit Indian mobile number to send a live test OTP.' });
  }

  try {
    const keyTarget = cfg.mode === 'email' ? email : phone;
    otpStore.delete(`admin-test:${keyTarget}`);
    const result = await dispatchOtp({ phone, email, purpose: 'admin-test' });
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// Serve phone photos in public/phones and built Vite frontend if present
const publicDir = path.join(__dirname, '..', 'public');
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
}
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Nanded Phone Buyer server running at http://localhost:${PORT} (DB: ${getStorageMode()})`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
