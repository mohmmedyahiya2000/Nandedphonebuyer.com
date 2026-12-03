import { PROMO_CODES } from './seedData.js';

export const ISSUE_PENALTIES = {
  battery_weak: { label: 'Battery drains fast / Health < 80%', pct: 0.08 },
  back_camera: { label: 'Rear camera blurry / OIS / lens issue', pct: 0.12 },
  front_camera: { label: 'Front selfie camera not working properly', pct: 0.07 },
  biometrics: { label: 'Fingerprint / Face ID sensor faulty', pct: 0.12 },
  charging_port: { label: 'Charging port loose or slow', pct: 0.06 },
  speaker_mic: { label: 'Speaker, earpiece or mic distortion', pct: 0.07 },
  wifi_bt: { label: 'Wi-Fi / Bluetooth / GPS connectivity drop', pct: 0.08 },
  buttons: { label: 'Power or Volume buttons hard/broken', pct: 0.04 },
};

export const SCREEN_DEDUCTIONS = {
  flawless: { label: 'Flawless (No scratches or marks)', pct: 0 },
  minor_scratches: { label: 'Minor micro-scratches (visible closely)', pct: 0.06 },
  cracked_glass: { label: 'Cracked glass (Touch & display still work)', pct: 0.22 },
  dead_display: { label: 'Display lines, black spots, flicker or dead screen', pct: 0.42 },
};

export const BODY_DEDUCTIONS = {
  flawless: { label: 'Mint / Like New', pct: 0 },
  minor_wear: { label: 'Light scuffs or minor corner marks', pct: 0.05 },
  heavy_dents: { label: 'Heavy dents, deep scratches or bent frame', pct: 0.15 },
  broken_back: { label: 'Cracked back glass or missing panel', pct: 0.22 },
};

export const WARRANTY_ADJUSTMENTS = {
  under_3m: { label: '0–3 Months Old (Brand Warranty)', pct: 0.10 },
  '3_to_6m': { label: '3–6 Months Old (Brand Warranty)', pct: 0.05 },
  '6_to_11m': { label: '6–11 Months Old (Brand Warranty)', pct: 0.02 },
  out_of_warranty: { label: 'Out of Warranty (> 11 Months)', pct: -0.05 },
};

export function calculatePhoneQuote({ model, variantLabel, condition, promoCode, promoList = PROMO_CODES }) {
  const variant = model.variants.find((v) => v.label === variantLabel) || model.variants[0];
  const basePrice = Number(variant.basePrice);

  if (!condition?.isOriginal) {
    return {
      eligible: false,
      reason: 'Nanded Phone Buyer only purchases genuine, IMEI-verified smartphones with legitimate ownership.',
      basePrice,
      variantLabel: variant.label,
      finalPrice: 0,
      breakdown: [],
    };
  }

  // Dead / Not turning on phone
  if (condition.turnsOn === false) {
    const sparePrice = Math.max(500, Math.round((basePrice * 0.15) / 10) * 10);
    return {
      eligible: true,
      isDeadDevice: true,
      basePrice,
      variantLabel: variant.label,
      finalPrice: sparePrice,
      breakdown: [
        { label: 'Model Variant Base Value', amount: basePrice, type: 'base' },
        { label: 'Device Does Not Power On (Parts Valuation)', amount: -(basePrice - sparePrice), type: 'deduction' },
      ],
      promoApplied: null,
    };
  }

  const breakdown = [{ label: `${model.name} (${variant.label}) Base`, amount: basePrice, type: 'base' }];
  let running = basePrice;

  if (condition.callsWork === false) {
    const ded = Math.round(basePrice * 0.22);
    running -= ded;
    breakdown.push({ label: 'Unable to make/receive calls or network issue', amount: -ded, type: 'deduction' });
  }

  if (condition.touchWorks === false) {
    const ded = Math.round(basePrice * 0.24);
    running -= ded;
    breakdown.push({ label: 'Touchscreen unresponsive / ghost touch', amount: -ded, type: 'deduction' });
  }

  const screenMeta = SCREEN_DEDUCTIONS[condition.screenCondition] || SCREEN_DEDUCTIONS.flawless;
  if (screenMeta.pct > 0) {
    const ded = Math.round(basePrice * screenMeta.pct);
    running -= ded;
    breakdown.push({ label: `Screen: ${screenMeta.label}`, amount: -ded, type: 'deduction' });
  }

  const bodyMeta = BODY_DEDUCTIONS[condition.bodyCondition] || BODY_DEDUCTIONS.flawless;
  if (bodyMeta.pct > 0) {
    const ded = Math.round(basePrice * bodyMeta.pct);
    running -= ded;
    breakdown.push({ label: `Body: ${bodyMeta.label}`, amount: -ded, type: 'deduction' });
  }

  const issues = Array.isArray(condition.issues) ? condition.issues : [];
  let totalIssuePct = 0;
  for (const issueKey of issues) {
    const meta = ISSUE_PENALTIES[issueKey];
    if (meta) {
      totalIssuePct += meta.pct;
      const ded = Math.round(basePrice * meta.pct);
      running -= ded;
      breakdown.push({ label: `Issue: ${meta.label}`, amount: -ded, type: 'deduction' });
    }
  }
  // Cap extreme combined issue deduction at 65% of base so working phones retain fair scrap floor
  if (totalIssuePct > 0.65) {
    const refund = Math.round(basePrice * (totalIssuePct - 0.65));
    running += refund;
    breakdown.push({ label: 'Multi-issue cap adjustment', amount: refund, type: 'bonus' });
  }

  const warrantyMeta = WARRANTY_ADJUSTMENTS[condition.warranty] || WARRANTY_ADJUSTMENTS.out_of_warranty;
  if (warrantyMeta.pct !== 0) {
    const adj = Math.round(basePrice * warrantyMeta.pct);
    running += adj;
    breakdown.push({
      label: warrantyMeta.label,
      amount: adj,
      type: adj >= 0 ? 'bonus' : 'deduction',
    });
  }

  // Accessories
  if (condition.hasBox) {
    const bonus = Math.min(1200, Math.max(300, Math.round((basePrice * 0.02) / 50) * 50));
    running += bonus;
    breakdown.push({ label: 'Original IMEI-matching Box', amount: bonus, type: 'bonus' });
  }
  if (condition.hasCharger) {
    const bonus = Math.min(1000, Math.max(300, Math.round((basePrice * 0.02) / 50) * 50));
    running += bonus;
    breakdown.push({ label: 'Original Adapter & Cable', amount: bonus, type: 'bonus' });
  }
  if (condition.hasBill) {
    const bonus = Math.min(1500, Math.max(500, Math.round((basePrice * 0.025) / 50) * 50));
    running += bonus;
    breakdown.push({ label: 'Valid GST Purchase Invoice', amount: bonus, type: 'bonus' });
  }

  // Minimum floor for working device
  running = Math.max(1200, running);
  running = Math.round(running / 10) * 10;

  let promoApplied = null;
  if (promoCode) {
    const clean = String(promoCode).trim().toUpperCase();
    const found = promoList.find((p) => p.active && p.code === clean);
    if (found && running >= found.minValue) {
      running += found.bonusAmount;
      promoApplied = { code: found.code, bonusAmount: found.bonusAmount, title: found.title };
      breakdown.push({ label: `Promo (${found.code})`, amount: found.bonusAmount, type: 'bonus' });
    }
  }

  return {
    eligible: true,
    isDeadDevice: false,
    basePrice,
    variantLabel: variant.label,
    finalPrice: running,
    breakdown,
    promoApplied,
  };
}
