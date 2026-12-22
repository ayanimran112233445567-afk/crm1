import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  ClipboardList,
  Copy,
  CreditCard,
  Globe,
  Lock,
  MessageCircle,
  Plus,
  Landmark,
  X,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  convertToPKR,
  formatForeignCurrency,
  formatLakhCrore,
  formatPKR,
} from '../utils/format';
import { CurrencyCode, ForeignSupplier, OverseasPaymentMethod } from '../types';
import { ExchangeRateBar } from '../components/ExchangeRateBar';
import { PageHeaderBanner } from '../components/PageHeaderBanner';

const COUNTRY_BADGE: Record<string, string> = {
  China: '🇨🇳 China',
  Germany: '🇩🇪 Germany',
  Turkey: '🇹🇷 Turkey',
  Japan: '🇯🇵 Japan',
  Italy: '🇮🇹 Italy',
};

export const ForeignBuyingPage: React.FC = () => {
  const { state, addSupplier, addPurchaseOrder, addOverseasPayment, notify } = useApp();
  const [tab, setTab] = useState<'orders' | 'suppliers' | 'payments'>('orders');
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [showPoModal, setShowPoModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);

  const [supForm, setSupForm] = useState({
    companyName: '',
    country: 'China' as ForeignSupplier['country'],
    city: '',
    contactPerson: '',
    phone: '',
    whatsapp: '',
    bankName: '',
    swiftOrIban: '',
    catalogText: '',
  });

  const [poForm, setPoForm] = useState({
    supplierId: state.suppliers[0]?.id ?? '',
    machineModel: '',
    category: 'CNC Machinery',
    quantity: 1,
    unitPriceForeign: 12000,
    currency: 'USD' as CurrencyCode,
    readyToShipDate: '2027-01-15',
  });

  const [payForm, setPayForm] = useState({
    poId: state.purchaseOrders[0]?.id ?? '',
    method: 'Bank Wire (TT)' as OverseasPaymentMethod,
    amountForeign: 5000,
    referenceNo: '',
    notes: '',
  });

  const getPaidForPo = (poId: string) =>
    state.overseasPayments
      .filter((p) => p.poId === poId)
      .reduce((sum, p) => sum + p.amountForeign, 0);

  const openOrderForSupplier = (supplierId: string) => {
    setPoForm((prev) => ({ ...prev, supplierId }));
    setShowPoModal(true);
  };

  const openPaymentForPo = (poId: string, remaining: number) => {
    setPayForm((prev) => ({
      ...prev,
      poId,
      amountForeign: Math.max(100, Math.round(remaining)),
    }));
    setShowPayModal(true);
  };

  const handleAddSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supForm.companyName.trim()) return;
    addSupplier({
      companyName: supForm.companyName.trim(),
      country: supForm.country,
      city: supForm.city || 'Industrial Zone',
      contactPerson: supForm.contactPerson || 'Export Manager',
      phone: supForm.phone || '+86 000 0000',
      whatsapp: supForm.whatsapp || supForm.phone,
      bankName: supForm.bankName || 'International Wire Bank',
      swiftOrIban: supForm.swiftOrIban || 'SWIFT-PENDING',
      catalog: supForm.catalogText
        ? supForm.catalogText.split(',').map((s) => s.trim())
        : ['Industrial Machine'],
      rating: 5,
    });
    setSupForm({
      companyName: '',
      country: 'China',
      city: '',
      contactPerson: '',
      phone: '',
      whatsapp: '',
      bankName: '',
      swiftOrIban: '',
      catalogText: '',
    });
    setShowSupplierModal(false);
  };

  const handleAddPo = (e: React.FormEvent) => {
    e.preventDefault();
    const supplier = state.suppliers.find((s) => s.id === poForm.supplierId);
    if (!supplier || !poForm.machineModel.trim()) return;
    const poNumber = `PO-2026-${String(93 + state.purchaseOrders.length).padStart(3, '0')}`;
    addPurchaseOrder({
      poNumber,
      supplierId: supplier.id,
      supplierName: supplier.companyName,
      country: supplier.country,
      machineModel: poForm.machineModel.trim(),
      category: poForm.category,
      quantity: Math.max(1, Number(poForm.quantity)),
      unitPriceForeign: Math.max(1, Number(poForm.unitPriceForeign)),
      currency: poForm.currency,
      lockedExchangeRate: state.exchangeRates[poForm.currency],
      orderDate: new Date().toISOString().split('T')[0],
      readyToShipDate: poForm.readyToShipDate,
      status: 'Ordered',
    });
    setPoForm((prev) => ({ ...prev, machineModel: '' }));
    setShowPoModal(false);
  };

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const po = state.purchaseOrders.find((p) => p.id === payForm.poId);
    if (!po) return;
    addOverseasPayment({
      poId: po.id,
      date: new Date().toISOString().split('T')[0],
      method: payForm.method,
      amountForeign: Math.max(1, Number(payForm.amountForeign)),
      currency: po.currency,
      exchangeRateUsed: state.exchangeRates[po.currency],
      referenceNo: payForm.referenceNo || `TT-${Date.now().toString().slice(-6)}`,
      notes: payForm.notes || `${payForm.method} for ${po.poNumber}`,
    });
    setPayForm((prev) => ({ ...prev, referenceNo: '', notes: '' }));
    setShowPayModal(false);
  };

  // Historical FX Rate Lock: every PO uses its own lockedExchangeRate so updating today's FX never mutates past orders
  const totalOrderedPkr = state.purchaseOrders.reduce((sum, po) => {
    const fx = po.lockedExchangeRate || state.exchangeRates[po.currency];
    return sum + Math.round(po.unitPriceForeign * po.quantity * fx);
  }, 0);
  const totalPaidPkr = state.overseasPayments.reduce(
    (sum, pay) => sum + Math.round(pay.amountForeign * pay.exchangeRateUsed),
    0
  );

  return (
    <div>
      <PageHeaderBanner
        partTag="PART 1 • FOREIGN BUYING & SUPPLIERS"
        urduSubtitle="Global Factory Procurement — China, Germany, Turkey & Japan"
        title="Foreign Suppliers, Purchase Orders & TT / LC Tracker"
        description="Maintain your verified directory of overseas factories, place machine Purchase Orders in USD, Yuan, or Euro, and track every advance token, bank wire (TT), and Letter of Credit (LC)."
        actions={
          <>
            <button
              onClick={() => setShowSupplierModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.08] px-3.5 py-2.5 text-xs font-bold text-white ring-1 ring-white/15 hover:bg-white/15"
            >
              <Building2 className="h-4 w-4 text-sky-300" />+ Add Factory
            </button>
            <button
              onClick={() => setShowPayModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.08] px-3.5 py-2.5 text-xs font-bold text-white ring-1 ring-white/15 hover:bg-white/15"
            >
              <CreditCard className="h-4 w-4 text-emerald-300" />+ Log TT / LC
            </button>
            <button
              onClick={() => setShowPoModal(true)}
              className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold"
            >
              <Plus className="h-4 w-4" />
              New Purchase Order
            </button>
          </>
        }
        keyPoints={[
          {
            label: '1. Factory Directory',
            title: 'Global Supplier Phonebook',
            detail:
              'Store WhatsApp contacts, bank SWIFT/IBAN codes, and machine catalogs for China, Germany, Turkey & Japan factories.',
            accent: 'amber',
          },
          {
            label: '2. Auto PKR Math',
            title: 'Instant USD / Yuan / Euro Conversion',
            detail:
              'Enter foreign unit prices and immediately see Pakistani Rupee & Lakh/Crore totals using live exchange rates.',
            accent: 'emerald',
          },
          {
            label: '3. TT & LC Tracking',
            title: 'Step-by-Step Wire Monitoring',
            detail:
              'Track 30% production advances, 70% TT balances, and bank LCs per Purchase Order with live paid % bars.',
            accent: 'blue',
          },
        ]}
      />

      <ExchangeRateBar />

      <div className="mb-4 grid gap-3 sm:grid-cols-3 tabular-nums">
        <div className="dubai-card rounded-2xl p-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            Foreign Factory Partners
          </p>
          <p className="font-display mt-1 text-xl font-extrabold text-white">
            {state.suppliers.length} Verified Factories
          </p>
          <p className="mt-0.5 text-xs text-slate-400">China, Germany, Turkey &amp; Japan</p>
        </div>
        <div className="dubai-card rounded-2xl p-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            Total Active Purchase Orders
          </p>
          <p className="font-display mt-1 text-xl font-extrabold text-sky-300">
            {formatLakhCrore(totalOrderedPkr)}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            {formatPKR(totalOrderedPkr)} across {state.purchaseOrders.length} FX-locked orders
          </p>
        </div>
        <div className="dubai-card-gold rounded-2xl p-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300/90">
            Total Paid Abroad (Token / TT / LC)
          </p>
          <p className="font-display mt-1 text-xl font-extrabold text-emerald-400">
            {formatLakhCrore(totalPaidPkr)}
          </p>
          <p className="mt-0.5 text-xs text-slate-300">
            Remaining balance:{' '}
            <strong className="text-white">
              {formatLakhCrore(Math.max(0, totalOrderedPkr - totalPaidPkr))}
            </strong>
          </p>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab('orders')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'orders'
                ? 'btn-gold'
                : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            Order List (Purchase Orders)
          </button>
          <button
            onClick={() => setTab('suppliers')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'suppliers'
                ? 'btn-gold'
                : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
            }`}
          >
            <Globe className="h-4 w-4" />
            Foreign Supplier Directory ({state.suppliers.length})
          </button>
          <button
            onClick={() => setTab('payments')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'payments'
                ? 'btn-gold'
                : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
            }`}
          >
            <CreditCard className="h-4 w-4" />
            Overseas Payment Tracker ({state.overseasPayments.length})
          </button>
        </div>
        {tab !== 'orders' && (
          <button
            onClick={() => setTab('orders')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-bold text-slate-200 hover:bg-amber-400 hover:text-slate-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Order List
          </button>
        )}
      </div>

      {/* TAB 1: Purchase Orders — Immediate Above-the-Fold Active PO Summary Table + Detailed TT Progress */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {/* Compact Executive PO Summary Table (Visible Immediately Above the Fold) */}
          <div className="dubai-card overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
              <div className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                Active Purchase Orders &amp; TT Progress ({state.purchaseOrders.length})
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                <Lock className="h-3 w-3" /> Historical FX Rate Locked Per PO
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums">
                <thead className="border-b border-white/10 bg-white/[0.03] text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">PO # &amp; Factory</th>
                    <th className="px-3 py-2.5">Machine Model</th>
                    <th className="px-3 py-2.5 text-right">Foreign Total</th>
                    <th className="px-3 py-2.5 text-right">Locked FX / PKR</th>
                    <th className="px-3 py-2.5">TT / LC Progress</th>
                    <th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {state.purchaseOrders.map((po) => {
                    const totalForeign = po.unitPriceForeign * po.quantity;
                    const fxRate = po.lockedExchangeRate || state.exchangeRates[po.currency];
                    const totalPkr = Math.round(totalForeign * fxRate);
                    const paidForeign = getPaidForPo(po.id);
                    const remainingForeign = Math.max(0, totalForeign - paidForeign);
                    const pctPaid = Math.min(100, Math.round((paidForeign / totalForeign) * 100));

                    return (
                      <tr key={po.id} className="transition hover:bg-white/[0.03]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono-code rounded bg-amber-400/15 px-1.5 py-0.5 text-[11px] font-extrabold text-amber-300">
                              {po.poNumber}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {COUNTRY_BADGE[po.country] ?? po.country}
                            </span>
                          </div>
                          <div className="mt-0.5 font-semibold text-slate-200">{po.supplierName}</div>
                        </td>
                        <td className="px-3 py-3">
                          <div className="font-bold text-white">{po.machineModel}</div>
                          <div className="text-[11px] text-slate-400">
                            {po.quantity} pcs • Ready {po.readyToShipDate} •{' '}
                            <span className="text-sky-300">{po.status}</span>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <div className="font-mono-code font-extrabold text-white">
                            {formatForeignCurrency(totalForeign, po.currency)}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {po.quantity} × {formatForeignCurrency(po.unitPriceForeign, po.currency)}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <div className="font-bold text-amber-300">{formatLakhCrore(totalPkr)}</div>
                          <div className="inline-flex items-center gap-1 text-[10px] text-emerald-400">
                            <Lock className="h-2.5 w-2.5" />
                            1 {po.currency} = Rs. {fxRate}
                          </div>
                        </td>
                        <td className="min-w-[165px] px-3 py-3">
                          <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
                            <span className="text-slate-300">
                              {formatForeignCurrency(paidForeign, po.currency)}
                            </span>
                            <span
                              className={pctPaid >= 100 ? 'text-emerald-400' : 'text-amber-300'}
                            >
                              {pctPaid}%
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className={`h-full rounded-full ${
                                pctPaid >= 100 ? 'bg-emerald-400' : 'bg-amber-400'
                              }`}
                              style={{ width: `${pctPaid}%` }}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {remainingForeign > 0 ? (
                            <button
                              onClick={() => openPaymentForPo(po.id, remainingForeign)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-emerald-400"
                            >
                              <CreditCard className="h-3 w-3" />
                              Pay {formatForeignCurrency(remainingForeign, po.currency)}
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                              <CheckCircle2 className="h-3 w-3" />
                              Paid 100%
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Suppliers */}
      {tab === 'suppliers' && (
        <div className="grid gap-4 md:grid-cols-2">
          {state.suppliers.map((sup) => (
            <div
              key={sup.id}
              className="dubai-card flex flex-col justify-between rounded-2xl p-5 transition hover:border-amber-400/40"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-full bg-white/[0.08] px-3 py-1 text-xs font-bold text-amber-300">
                      {COUNTRY_BADGE[sup.country] ?? sup.country} — {sup.city}
                    </span>
                    <h3 className="font-display mt-2.5 text-base font-extrabold text-white">
                      {sup.companyName}
                    </h3>
                    <p className="text-xs text-slate-400">Export Contact: {sup.contactPerson}</p>
                  </div>
                  <a
                    href={`https://wa.me/${sup.whatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </div>

                <div className="mt-4 space-y-2 rounded-xl bg-white/[0.04] p-3.5 text-xs text-slate-300 ring-1 ring-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Landmark className="h-3.5 w-3.5 text-amber-400" />
                      <span className="font-bold text-white">{sup.bankName}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(sup.swiftOrIban);
                        notify('Copied Bank SWIFT / IBAN');
                      }}
                      className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[11px] font-bold text-amber-300 hover:bg-white/20"
                    >
                      <Copy className="h-3 w-3" />
                      Copy SWIFT
                    </button>
                  </div>
                  <div className="font-mono-code text-[11px] text-slate-300">{sup.swiftOrIban}</div>
                  <div className="text-slate-400">Direct Phone: {sup.phone}</div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {sup.catalog.map((item, i) => (
                    <span
                      key={i}
                      className="rounded-md bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-300"
                    >
                      {item}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => openOrderForSupplier(sup.id)}
                  className="btn-gold rounded-lg px-3 py-1.5 text-xs font-extrabold"
                >
                  + Order Machine
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Payments */}
      {tab === 'payments' && (
        <div className="dubai-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.03] text-xs font-extrabold uppercase text-amber-300/80">
                <tr>
                  <th className="px-4 py-3.5">Date &amp; Bank Ref</th>
                  <th className="px-4 py-3.5">Purchase Order</th>
                  <th className="px-4 py-3.5">Method</th>
                  <th className="px-4 py-3.5 text-right">Foreign Amount</th>
                  <th className="px-4 py-3.5 text-right">PKR Equivalent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {state.overseasPayments.map((pay) => {
                  const po = state.purchaseOrders.find((p) => p.id === pay.poId);
                  const pkr = Math.round(pay.amountForeign * pay.exchangeRateUsed);
                  return (
                    <tr key={pay.id} className="hover:bg-white/[0.03]">
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-white">{pay.date}</div>
                        <div className="font-mono-code text-xs text-slate-400">
                          {pay.referenceNo}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-amber-200">{po?.poNumber ?? pay.poId}</div>
                        <div className="text-xs text-slate-400">{pay.notes}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                          <CheckCircle2 className="h-3 w-3" />
                          {pay.method}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-extrabold text-white tabular-nums">
                        {formatForeignCurrency(pay.amountForeign, pay.currency)}
                        <div className="text-[11px] font-normal text-slate-400">
                          @ Rs. {pay.exchangeRateUsed}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-extrabold text-amber-300 tabular-nums">
                        {formatPKR(pkr)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modals */}
      {showSupplierModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleAddSupplier}
            className="w-full max-w-lg rounded-3xl border border-amber-400/25 bg-[#0d1425] p-6 text-white shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">Add Foreign Factory Supplier</h3>
              <button type="button" onClick={() => setShowSupplierModal(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-300">Factory / Company Name</label>
                <input
                  required
                  value={supForm.companyName}
                  onChange={(e) => setSupForm({ ...supForm, companyName: e.target.value })}
                  placeholder="e.g. Shanghai Hongda Machinery Co."
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Country</label>
                <select
                  value={supForm.country}
                  onChange={(e) =>
                    setSupForm({ ...supForm, country: e.target.value as ForeignSupplier['country'] })
                  }
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                >
                  <option value="China">China</option>
                  <option value="Germany">Germany</option>
                  <option value="Turkey">Turkey</option>
                  <option value="Japan">Japan</option>
                  <option value="Italy">Italy</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">City</label>
                <input
                  value={supForm.city}
                  onChange={(e) => setSupForm({ ...supForm, city: e.target.value })}
                  placeholder="e.g. Shanghai"
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Contact Person</label>
                <input
                  value={supForm.contactPerson}
                  onChange={(e) => setSupForm({ ...supForm, contactPerson: e.target.value })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">WhatsApp Number</label>
                <input
                  value={supForm.whatsapp}
                  onChange={(e) => setSupForm({ ...supForm, whatsapp: e.target.value })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-300">Bank Name &amp; SWIFT / IBAN</label>
                <input
                  value={supForm.swiftOrIban}
                  onChange={(e) => setSupForm({ ...supForm, swiftOrIban: e.target.value })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-300">
                  Machine Catalog (comma separated)
                </label>
                <input
                  value={supForm.catalogText}
                  onChange={(e) => setSupForm({ ...supForm, catalogText: e.target.value })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSupplierModal(false)}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-400 hover:bg-white/10"
              >
                Cancel
              </button>
              <button type="submit" className="btn-gold rounded-xl px-5 py-2 text-sm font-extrabold">
                Save Factory
              </button>
            </div>
          </form>
        </div>
      )}

      {showPoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleAddPo}
            className="w-full max-w-lg rounded-3xl border border-amber-400/25 bg-[#0d1425] p-6 text-white shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">Create Foreign Purchase Order</h3>
              <button type="button" onClick={() => setShowPoModal(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-300">Foreign Supplier</label>
                <select
                  value={poForm.supplierId}
                  onChange={(e) => setPoForm({ ...poForm, supplierId: e.target.value })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                >
                  {state.suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.companyName} ({s.country})
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-300">Machine Model</label>
                <input
                  required
                  value={poForm.machineModel}
                  onChange={(e) => setPoForm({ ...poForm, machineModel: e.target.value })}
                  placeholder="e.g. CNC Plasma Cutting Table 1530"
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Quantity (Pieces)</label>
                <input
                  type="number"
                  min={1}
                  value={poForm.quantity}
                  onChange={(e) => setPoForm({ ...poForm, quantity: Number(e.target.value) })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Currency</label>
                <select
                  value={poForm.currency}
                  onChange={(e) => setPoForm({ ...poForm, currency: e.target.value as CurrencyCode })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                >
                  <option value="USD">US Dollars ($)</option>
                  <option value="CNY">Chinese Yuan (¥)</option>
                  <option value="EUR">Euro (€)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">
                  Price Per Machine ({poForm.currency})
                </label>
                <input
                  type="number"
                  min={1}
                  value={poForm.unitPriceForeign}
                  onChange={(e) =>
                    setPoForm({ ...poForm, unitPriceForeign: Number(e.target.value) })
                  }
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Ready to Ship Date</label>
                <input
                  type="date"
                  value={poForm.readyToShipDate}
                  onChange={(e) => setPoForm({ ...poForm, readyToShipDate: e.target.value })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-4 rounded-xl border border-amber-400/25 bg-amber-400/10 p-3 text-xs font-bold text-amber-200">
              Auto PKR Conversion:{' '}
              {formatPKR(
                convertToPKR(
                  poForm.unitPriceForeign * poForm.quantity,
                  poForm.currency,
                  state.exchangeRates
                )
              )}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPoModal(false)}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-400 hover:bg-white/10"
              >
                Cancel
              </button>
              <button type="submit" className="btn-gold rounded-xl px-5 py-2 text-sm font-extrabold">
                Create Order
              </button>
            </div>
          </form>
        </div>
      )}

      {showPayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleAddPayment}
            className="w-full max-w-md rounded-3xl border border-amber-400/25 bg-[#0d1425] p-6 text-white shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">Log Overseas Payment</h3>
              <button type="button" onClick={() => setShowPayModal(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-300">Purchase Order</label>
                <select
                  value={payForm.poId}
                  onChange={(e) => setPayForm({ ...payForm, poId: e.target.value })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                >
                  {state.purchaseOrders.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.poNumber} — {p.machineModel} ({p.currency})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Method</label>
                <select
                  value={payForm.method}
                  onChange={(e) =>
                    setPayForm({ ...payForm, method: e.target.value as OverseasPaymentMethod })
                  }
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                >
                  <option value="Advance Token">Advance Token</option>
                  <option value="Bank Wire (TT)">Bank Wire (TT)</option>
                  <option value="Bank Guarantee (LC)">Bank Guarantee (LC)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Amount Sent (Foreign)</label>
                <input
                  type="number"
                  min={1}
                  value={payForm.amountForeign}
                  onChange={(e) => setPayForm({ ...payForm, amountForeign: Number(e.target.value) })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Bank Reference / LC #</label>
                <input
                  value={payForm.referenceNo}
                  onChange={(e) => setPayForm({ ...payForm, referenceNo: e.target.value })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPayModal(false)}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-400 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-500 px-5 py-2 text-sm font-extrabold text-slate-950 hover:bg-emerald-400"
              >
                Record Payment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
