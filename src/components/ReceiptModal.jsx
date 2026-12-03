import React from 'react';
import { X, Printer, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { formatINR, formatDateTime } from '../utils/api';

export default function ReceiptModal({ order, onClose }) {
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between no-print">
          <div>
            <div className="text-xs font-semibold text-brand-300">Digital Sell Receipt & Pickup Pass</div>
            <div className="font-mono font-bold text-base">{order.id}</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-xl bg-brand-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 hover:bg-brand-400"
            >
              <Printer className="w-3.5 h-3.5" /> Print / PDF
            </button>
            <button onClick={onClose} className="p-1.5 rounded-full bg-white/10 hover:bg-white/20">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          <div className="flex items-start justify-between border-b border-dashed border-slate-200 pb-4">
            <div>
              <h2 className="font-display font-extrabold text-xl text-slate-900">Nanded Phone Buyer</h2>
              <p className="text-xs text-slate-500">Vazirabad Hub, Nanded, Maharashtra — 431601</p>
              <p className="text-xs text-slate-500 mt-0.5">Order Date: {formatDateTime(order.createdAt)}</p>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-50 text-brand-800 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" /> {order.status}
              </span>
              <div className="text-[11px] font-mono text-slate-500 mt-1">Customer ID: {order.customerId}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-slate-50 rounded-2xl p-4 text-xs">
            <div>
              <div className="text-slate-400 font-semibold uppercase mb-1">Seller Details</div>
              <div className="font-bold text-slate-900">{order.customerName}</div>
              <div className="text-slate-600">+91 {order.customerPhone}</div>
            </div>
            <div>
              <div className="text-slate-400 font-semibold uppercase mb-1">Nanded Pickup Address</div>
              <div className="font-semibold text-slate-800 flex items-start gap-1">
                <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
                <span>
                  {order.pickup?.addressLine}, {order.pickup?.localityName} - {order.pickup?.pincode}
                </span>
              </div>
              <div className="text-slate-500 mt-0.5">
                Slot: {order.pickup?.date} ({order.pickup?.slot})
              </div>
            </div>
          </div>

          <div className="border border-slate-200 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <div className="text-xs text-slate-500">{order.brandName}</div>
                <div className="font-bold text-base text-slate-900">{order.modelName}</div>
                <div className="text-xs text-slate-600">Variant: {order.variantLabel}</div>
                {order.imei && <div className="text-xs font-mono text-slate-500 mt-0.5">IMEI: {order.imei}</div>}
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-500">Offer Amount</div>
                <div className="font-display text-2xl font-extrabold text-brand-700">
                  {formatINR(order.finalPrice)}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Payout Mode</span>
              <span className="font-bold text-slate-900">
                {order.payment?.mode} {order.payment?.upiId ? `(${order.payment.upiId})` : ''}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Status</span>
              <span className="font-bold text-slate-900">{order.payment?.status}</span>
            </div>
            {order.payment?.utrRef && (
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction UTR</span>
                <span className="font-mono font-bold text-emerald-700">{order.payment.utrRef}</span>
              </div>
            )}
            {order.assignedAgent && (
              <div className="flex justify-between">
                <span className="text-slate-500">Assigned Pickup Executive</span>
                <span className="font-bold text-slate-900">
                  {order.assignedAgent.name} (+91 {order.assignedAgent.phone})
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-2 border-t border-slate-100">
            <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0" />
            <span>
              Device undergoes 18-point doorstep QC & factory data wipe before handover in Nanded.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
