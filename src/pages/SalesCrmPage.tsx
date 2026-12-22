import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  Building2,
  CheckCircle2,
  CreditCard,
  FileSpreadsheet,
  MessageCircle,
  Plus,
  Printer,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatLakhCrore, formatPKR } from '../utils/format';
import { CustomerDeal, PipelineStage } from '../types';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { MachineIllustration } from '../components/MachineIllustration';

const PIPELINE_STAGES: PipelineStage[] = [
  'New Call / Inquiry',
  'Meeting / Demo',
  'Rate Sheet Sent',
  'Final Deal Done',
];

export const SalesCrmPage: React.FC = () => {
  const { state, addDeal, advanceDealStage, recordInstallmentPayment, notify } = useApp();
  const [tab, setTab] = useState<'pipeline' | 'ratesheet' | 'installments'>('pipeline');
  const [showAddLead, setShowAddLead] = useState(false);
  const [statementDeal, setStatementDeal] = useState<CustomerDeal | null>(null);

  const [selectedDealId, setSelectedDealId] = useState(state.deals[2]?.id ?? state.deals[0]?.id ?? '');
  const [quoteDiscount, setQuoteDiscount] = useState(0);
  const [quoteWarranty, setQuoteWarranty] = useState<12 | 24>(12);
  const [quoteDelivery, setQuoteDelivery] = useState('5-7 Working Days (Doorstep Delivery)');

  const [leadForm, setLeadForm] = useState({
    customerName: '',
    companyName: '',
    city: 'Lahore',
    phone: '',
    machineModel: state.machines[0]?.modelName ?? 'Bodor F3015 Fiber Laser Cutter (3kW)',
    quotedPricePkr: state.machines[0]?.sellingPricePkr ?? 7450000,
    paymentPlan: 'Advance + Delivery' as CustomerDeal['paymentPlan'],
  });

  const selectedDeal = state.deals.find((d) => d.id === selectedDealId) ?? state.deals[0];
  const matchedMachine = state.machines.find(
    (m) => m.modelName === selectedDeal?.machineModel
  );
  const finalQuotePrice = Math.max(0, (selectedDeal?.quotedPricePkr ?? 0) - quoteDiscount);

  const handleAddLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadForm.customerName.trim() || !leadForm.companyName.trim()) return;
    addDeal({
      customerName: leadForm.customerName.trim(),
      companyName: leadForm.companyName.trim(),
      city: leadForm.city,
      phone: leadForm.phone || '0300-0000000',
      whatsapp: (leadForm.phone || '923000000000').replace(/[^0-9]/g, ''),
      machineModel: leadForm.machineModel,
      stage: 'New Call / Inquiry',
      quotedPricePkr: Number(leadForm.quotedPricePkr),
      finalDealPricePkr: Number(leadForm.quotedPricePkr),
      warrantyMonths: 12,
      deliveryDays: '7 Days',
      paymentPlan: leadForm.paymentPlan,
      installments: [],
      createdAt: new Date().toISOString().split('T')[0],
      salesRep: 'Usman Tariq',
    });
    setLeadForm((prev) => ({ ...prev, customerName: '', companyName: '', phone: '' }));
    setShowAddLead(false);
  };

  const buildWhatsAppQuoteUrl = () => {
    if (!selectedDeal) return '#';
    const text = [
      `*OFFICIAL RATE SHEET — ${state.company.name}*`,
      `Dear ${selectedDeal.customerName} (${selectedDeal.companyName}),`,
      ``,
      `*Machine:* ${selectedDeal.machineModel}`,
      `*Final Price:* ${formatPKR(finalQuotePrice)} (${formatLakhCrore(finalQuotePrice)})`,
      `*Warranty:* ${quoteWarranty === 24 ? '2 Years' : '1 Year'} Official Service Warranty`,
      `*Delivery & Setup:* ${quoteDelivery}`,
      ``,
      `Free installation & operator training included. Reply to confirm your booking!`,
    ].join('\n');
    return `https://wa.me/${selectedDeal.whatsapp}?text=${encodeURIComponent(text)}`;
  };

  const buildPaymentReminderUrl = (
    deal: CustomerDeal,
    label: string,
    remaining: number,
    due: string
  ) => {
    const text = `Hello ${deal.customerName}, friendly payment reminder from Al-Rehman Heavy Machinery for ${deal.machineModel} (${label}): Pending balance ${formatPKR(remaining)} is due on ${due}. Thank you!`;
    return `https://wa.me/${deal.whatsapp}?text=${encodeURIComponent(text)}`;
  };

  const dealsWithInstallments = state.deals.filter((d) => d.installments.length > 0);
  const totalMarketCredit = dealsWithInstallments.reduce(
    (sum, d) =>
      sum +
      d.installments.reduce((s, i) => s + Math.max(0, i.amountPkr - i.paidAmountPkr), 0),
    0
  );

  return (
    <div>
      <PageHeaderBanner
        partTag="PART 4 • LOCAL SALES CRM & INSTALLMENTS"
        urduSubtitle="Customer Pipeline, 1-Click WhatsApp Rate Sheets & Credit Recovery"
        title="Sales Pipeline, Official Rate Sheets & Installment Tracker"
        description="Manage every buyer inquiry from initial call to finalized deal, generate branded WhatsApp & PDF Rate Sheets in 1 click, and track cash or monthly installment collections."
        actions={
          <button
            onClick={() => setShowAddLead(true)}
            className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold"
          >
            <Plus className="h-4 w-4" />
            New Customer Inquiry
          </button>
        }
        keyPoints={[
          {
            label: '1. Buyer Pipeline',
            title: '4 Clear Deal Stages',
            detail:
              'Move prospects through New Inquiry → Meeting / Demo → Rate Sheet Sent → Final Deal Done with live stage totals.',
            accent: 'amber',
          },
          {
            label: '2. 1-Click Rate Sheet',
            title: 'WhatsApp & Print Ready',
            detail:
              'Create an official quotation featuring company logo, machine illustration, warranty period, discount slider, and PKR rate.',
            accent: 'emerald',
          },
          {
            label: '3. Installment Alerts',
            title: 'On-Time Payment Recovery',
            detail:
              'Track full cash, booking advance, delivery balance, and monthly installments with 1-click WhatsApp due reminders.',
            accent: 'blue',
          },
        ]}
      />

      {/* Tabs */}
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab('pipeline')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'pipeline'
                ? 'btn-gold'
                : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
            }`}
          >
            <Users className="h-4 w-4" />
            Customer Pipeline ({state.deals.length})
          </button>
          <button
            onClick={() => setTab('ratesheet')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'ratesheet'
                ? 'btn-gold'
                : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
            }`}
          >
            <FileSpreadsheet className="h-4 w-4" />
            1-Click Rate Sheet (WhatsApp Quote)
          </button>
          <button
            onClick={() => setTab('installments')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'installments'
                ? 'btn-gold'
                : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
            }`}
          >
            <CreditCard className="h-4 w-4" />
            Installment &amp; Credit Tracker ({formatLakhCrore(totalMarketCredit)} Due)
          </button>
        </div>
        {tab !== 'pipeline' && (
          <button
            onClick={() => setTab('pipeline')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-bold text-slate-200 hover:bg-amber-400 hover:text-slate-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Customer Pipeline
          </button>
        )}
      </div>

      {/* TAB 1: Pipeline */}
      {tab === 'pipeline' && (
        <div className="grid gap-4 lg:grid-cols-4">
          {PIPELINE_STAGES.map((stage, stageIdx) => {
            const stageDeals = state.deals.filter((d) => d.stage === stage);
            const stageValue = stageDeals.reduce((s, d) => s + d.finalDealPricePkr, 0);
            return (
              <div
                key={stage}
                className="light-pipeline-col flex flex-col rounded-2xl border border-white/10 bg-[#0b1020]/90 p-3.5"
              >
                <div className="mb-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                      {stage}
                    </h3>
                    <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-extrabold text-slate-950">
                      {stageDeals.length}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-extrabold text-white tabular-nums">
                    {formatLakhCrore(stageValue)}
                  </div>
                </div>

                <div className="space-y-3">
                  {stageDeals.map((deal) => (
                    <div
                      key={deal.id}
                      className="dubai-card rounded-xl p-3.5 transition hover:border-amber-400/45"
                    >
                      <div className="font-display text-sm font-extrabold text-white">
                        {deal.companyName}
                      </div>
                      <div className="text-xs text-slate-400">
                        {deal.customerName} • {deal.city}
                      </div>
                      <div className="mt-2 rounded-lg bg-white/[0.05] p-2 text-xs font-bold text-slate-200 ring-1 ring-white/10">
                        {deal.machineModel}
                      </div>
                      <div className="mt-2.5 flex items-center justify-between tabular-nums">
                        <span className="text-sm font-extrabold text-amber-300">
                          {formatLakhCrore(deal.finalDealPricePkr)}
                        </span>
                        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                          {deal.paymentPlan}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-2.5">
                        <button
                          onClick={() => {
                            setSelectedDealId(deal.id);
                            setTab('ratesheet');
                          }}
                          className="text-xs font-bold text-sky-300 hover:underline"
                        >
                          Rate Sheet
                        </button>
                        {stageIdx < PIPELINE_STAGES.length - 1 && (
                          <button
                            onClick={() =>
                              advanceDealStage(deal.id, PIPELINE_STAGES[stageIdx + 1])
                            }
                            className="btn-gold inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold"
                          >
                            Next
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: 1-Click Rate Sheet */}
      {tab === 'ratesheet' && selectedDeal && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="no-print dubai-card rounded-2xl p-5 lg:col-span-4">
            <h3 className="font-display text-base font-extrabold text-white">
              Customize Rate Sheet
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Select customer, adjust warranty or buyer discount, then share directly on WhatsApp.
            </p>
            <div className="mt-4 space-y-3.5">
              <div>
                <label className="text-xs font-bold text-slate-300">Select Customer / Deal</label>
                <select
                  value={selectedDeal.id}
                  onChange={(e) => setSelectedDealId(e.target.value)}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm font-medium"
                >
                  {state.deals.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.companyName} — {d.machineModel}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Warranty Period</label>
                <select
                  value={quoteWarranty}
                  onChange={(e) => setQuoteWarranty(Number(e.target.value) as 12 | 24)}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm font-medium"
                >
                  <option value={12}>1 Year Official Service Warranty</option>
                  <option value={24}>2 Years Extended Factory Warranty</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Delivery Time</label>
                <input
                  value={quoteDelivery}
                  onChange={(e) => setQuoteDelivery(e.target.value)}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-300">
                  <span>Special Buyer Discount</span>
                  <span className="text-emerald-400 tabular-nums">{formatPKR(quoteDiscount)}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={300000}
                  step={25000}
                  value={quoteDiscount}
                  onChange={(e) => setQuoteDiscount(Number(e.target.value))}
                  className="ops-slider mt-2 w-full"
                />
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <a
                  href={buildWhatsAppQuoteUrl()}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => notify('Opened WhatsApp Rate Sheet for ' + selectedDeal.companyName)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-md hover:bg-emerald-400"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send Rate Sheet on WhatsApp
                </a>
                <button
                  onClick={() => window.print()}
                  className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold"
                >
                  <Printer className="h-4 w-4" />
                  Print / Save PDF Quotation
                </button>
              </div>
            </div>
          </div>

          {/* Crisp White Printable Official Document Preview */}
          <div className="rounded-3xl bg-white p-7 text-slate-900 shadow-2xl ring-2 ring-amber-400/40 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-900 pb-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-amber-400 shadow-md">
                  <Building2 className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-extrabold tracking-tight text-slate-900">
                    {state.company.name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {state.company.address} • {state.company.phone} • {state.company.ntnNumber}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-extrabold uppercase text-amber-400">
                  Official Rate Sheet
                </span>
                <div className="mt-1.5 text-xs font-semibold text-slate-500">
                  Date: {new Date().toISOString().split('T')[0]}
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4 text-xs ring-1 ring-slate-200">
                <div className="font-extrabold uppercase text-slate-400">Quotation Prepared For</div>
                <div className="mt-1 text-sm font-extrabold text-slate-900">
                  {selectedDeal.companyName}
                </div>
                <div className="text-slate-600">
                  Attn: {selectedDeal.customerName} ({selectedDeal.phone})
                </div>
                <div className="text-slate-600">City: {selectedDeal.city}</div>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 text-xs ring-1 ring-slate-200">
                <div className="font-extrabold uppercase text-slate-400">Warranty &amp; Delivery</div>
                <div className="mt-1 flex items-center gap-1.5 font-bold text-emerald-700">
                  <ShieldCheck className="h-4 w-4" />
                  {quoteWarranty === 24 ? '2-Year' : '1-Year'} On-Site Service Warranty
                </div>
                <div className="mt-1 text-slate-600">Delivery: {quoteDelivery}</div>
                <div className="text-slate-600">Payment Plan: {selectedDeal.paymentPlan}</div>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-slate-200 p-5">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-2xl bg-slate-900 p-2">
                  <MachineIllustration
                    category={matchedMachine?.category}
                    modelName={selectedDeal.machineModel}
                    className="h-16 w-20"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-lg font-extrabold text-slate-900">
                    {selectedDeal.machineModel}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {matchedMachine?.specs ??
                      'Heavy-duty imported industrial machine with free installation & commissioning.'}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-sm tabular-nums">
                <div className="flex justify-between text-slate-600">
                  <span>Standard Showroom Rate</span>
                  <span className="font-semibold">{formatPKR(selectedDeal.quotedPricePkr)}</span>
                </div>
                {quoteDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Special Buyer Discount</span>
                    <span className="font-bold">- {formatPKR(quoteDiscount)}</span>
                  </div>
                )}
                <div className="flex flex-wrap justify-between border-t border-slate-200 pt-3 text-lg font-extrabold text-slate-900">
                  <span>Final Payable Price (PKR)</span>
                  <span className="text-blue-700">
                    {formatPKR(finalQuotePrice)} ({formatLakhCrore(finalQuotePrice)})
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 text-xs text-slate-500">
              * Includes certified mechanic visit for unpacking, 3-phase wiring check, test run, and
              operator training. Official warranty timer starts automatically upon installation
              sign-off.
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Installments */}
      {tab === 'installments' && (
        <div className="space-y-4">
          {dealsWithInstallments.map((deal) => {
            const totalPaid = deal.installments.reduce((s, i) => s + i.paidAmountPkr, 0);
            const pending = Math.max(0, deal.finalDealPricePkr - totalPaid);
            const pct = Math.min(100, Math.round((totalPaid / deal.finalDealPricePkr) * 100));

            return (
              <div key={deal.id} className="dubai-card rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-base font-extrabold text-white">
                      {deal.companyName}{' '}
                      <span className="text-xs font-semibold text-slate-400">
                        ({deal.customerName} — {deal.city})
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      {deal.machineModel} • Plan: <strong className="text-slate-200">{deal.paymentPlan}</strong>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-right tabular-nums">
                    <div>
                      <div className="text-xs text-slate-400">
                        Collected {formatLakhCrore(totalPaid)} /{' '}
                        {formatLakhCrore(deal.finalDealPricePkr)} ({pct}%)
                      </div>
                      <div className="text-base font-extrabold text-rose-400">
                        Pending: {formatPKR(pending)}
                      </div>
                    </div>
                    <button
                      onClick={() => setStatementDeal(deal)}
                      className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Receipt / Statement
                    </button>
                  </div>
                </div>

                <div className="my-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {deal.installments.map((inst) => {
                    const rem = Math.max(0, inst.amountPkr - inst.paidAmountPkr);
                    return (
                      <div
                        key={inst.id}
                        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3.5 text-xs ${
                          inst.status === 'Paid'
                            ? 'border-emerald-400/25 bg-emerald-500/10'
                            : inst.status === 'Overdue'
                            ? 'border-rose-400/35 bg-rose-500/15'
                            : inst.status === 'Due Soon'
                            ? 'border-amber-400/35 bg-amber-500/10'
                            : 'border-white/10 bg-white/[0.03]'
                        }`}
                      >
                        <div>
                          <div className="font-extrabold text-white">{inst.label}</div>
                          <div className="text-slate-300 tabular-nums">
                            Due: {inst.dueDate} •{' '}
                            {inst.status === 'Paid'
                              ? `Paid ${formatPKR(inst.paidAmountPkr)}`
                              : `Balance: ${formatPKR(rem)}`}
                          </div>
                        </div>

                        {inst.status === 'Paid' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 font-extrabold text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Paid
                          </span>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <a
                              href={buildPaymentReminderUrl(deal, inst.label, rem, inst.dueDate)}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() =>
                                notify(`Payment reminder sent via WhatsApp to ${deal.customerName}`)
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-amber-400/15 px-2.5 py-1.5 font-bold text-amber-300 ring-1 ring-amber-400/35 hover:bg-amber-400/25"
                            >
                              <BellRing className="h-3.5 w-3.5" />
                              Remind
                            </a>
                            <button
                              onClick={() =>
                                recordInstallmentPayment(deal.id, inst.id, rem, 'Bank Transfer')
                              }
                              className="rounded-lg bg-emerald-500 px-2.5 py-1.5 font-extrabold text-slate-950 hover:bg-emerald-400"
                            >
                              Mark Paid
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Official Printable Payment Receipt & Account Statement Modal */}
      {statementDeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 text-slate-900 shadow-2xl ring-2 ring-amber-400/50">
            <div className="no-print mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                Official Customer Payment Statement &amp; Receipt
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-blue-600"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save PDF
                </button>
                <button
                  onClick={() => setStatementDeal(null)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
              <div>
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  {state.company.name}
                </h2>
                <p className="text-xs text-slate-500">{state.company.address}</p>
                <p className="text-xs text-slate-500">
                  Tel: {state.company.phone} • {state.company.ntnNumber}
                </p>
              </div>
              <div className="text-right">
                <span className="rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-extrabold uppercase text-amber-400">
                  Statement of Account
                </span>
                <div className="mt-1 text-xs text-slate-500">
                  Issued: {new Date().toISOString().split('T')[0]}
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-3.5 text-xs sm:grid-cols-2">
              <div>
                <div className="font-bold uppercase text-slate-400">Customer Account</div>
                <div className="mt-0.5 text-sm font-extrabold text-slate-900">
                  {statementDeal.companyName}
                </div>
                <div className="text-slate-600">
                  {statementDeal.customerName} • {statementDeal.city} • {statementDeal.phone}
                </div>
              </div>
              <div>
                <div className="font-bold uppercase text-slate-400">Machinery Asset</div>
                <div className="mt-0.5 font-bold text-slate-900">{statementDeal.machineModel}</div>
                <div className="font-mono-code text-slate-600">
                  Serial: {statementDeal.serialNumber ?? 'Assigned on Dispatch'} •{' '}
                  {statementDeal.paymentPlan}
                </div>
              </div>
            </div>

            <table className="mt-4 w-full text-left text-xs">
              <thead className="border-y border-slate-200 bg-slate-100 font-extrabold uppercase text-slate-600">
                <tr>
                  <th className="px-3 py-2.5">Installment / Milestone</th>
                  <th className="px-3 py-2.5">Due Date</th>
                  <th className="px-3 py-2.5 text-right">Amount</th>
                  <th className="px-3 py-2.5 text-right">Paid</th>
                  <th className="px-3 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {statementDeal.installments.map((inst) => (
                  <tr key={inst.id}>
                    <td className="px-3 py-2.5 font-bold text-slate-900">{inst.label}</td>
                    <td className="px-3 py-2.5 text-slate-600">{inst.dueDate}</td>
                    <td className="px-3 py-2.5 text-right font-semibold">
                      {formatPKR(inst.amountPkr)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold text-emerald-700">
                      {formatPKR(inst.paidAmountPkr)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-extrabold">{inst.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {(() => {
              const paidSum = statementDeal.installments.reduce((s, i) => s + i.paidAmountPkr, 0);
              const dueSum = Math.max(0, statementDeal.finalDealPricePkr - paidSum);
              return (
                <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-center tabular-nums">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-500">Total Deal</div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {formatPKR(statementDeal.finalDealPricePkr)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-emerald-700">Total Paid</div>
                    <div className="text-sm font-extrabold text-emerald-700">
                      {formatPKR(paidSum)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-rose-700">Balance Due</div>
                    <div className="text-sm font-extrabold text-rose-700">{formatPKR(dueSum)}</div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Add Lead Modal */}
      {showAddLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleAddLead}
            className="w-full max-w-lg rounded-3xl border border-amber-400/25 bg-[#0d1425] p-6 text-white shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">Add New Customer Inquiry</h3>
              <button type="button" onClick={() => setShowAddLead(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-slate-300">Customer Name</label>
                <input
                  required
                  value={leadForm.customerName}
                  onChange={(e) => setLeadForm({ ...leadForm, customerName: e.target.value })}
                  placeholder="e.g. Haji Bashir Ahmed"
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Factory / Shop Name</label>
                <input
                  required
                  value={leadForm.companyName}
                  onChange={(e) => setLeadForm({ ...leadForm, companyName: e.target.value })}
                  placeholder="e.g. Bashir Steel & Pipes"
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">City</label>
                <input
                  value={leadForm.city}
                  onChange={(e) => setLeadForm({ ...leadForm, city: e.target.value })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Phone / WhatsApp</label>
                <input
                  value={leadForm.phone}
                  onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                  placeholder="0300-1234567"
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-300">Machine Interested In</label>
                <select
                  value={leadForm.machineModel}
                  onChange={(e) => {
                    const matched = state.machines.find((m) => m.modelName === e.target.value);
                    setLeadForm({
                      ...leadForm,
                      machineModel: e.target.value,
                      quotedPricePkr: matched?.sellingPricePkr ?? leadForm.quotedPricePkr,
                    });
                  }}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                >
                  {Array.from(new Set(state.machines.map((m) => m.modelName))).map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Quote Price (PKR)</label>
                <input
                  type="number"
                  value={leadForm.quotedPricePkr}
                  onChange={(e) =>
                    setLeadForm({ ...leadForm, quotedPricePkr: Number(e.target.value) })
                  }
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Payment Plan</label>
                <select
                  value={leadForm.paymentPlan}
                  onChange={(e) =>
                    setLeadForm({
                      ...leadForm,
                      paymentPlan: e.target.value as CustomerDeal['paymentPlan'],
                    })
                  }
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                >
                  <option value="Full Cash">Full Cash</option>
                  <option value="Advance + Delivery">Advance + Delivery</option>
                  <option value="Monthly Installments">Monthly Installments</option>
                </select>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddLead(false)}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-400 hover:bg-white/10"
              >
                Cancel
              </button>
              <button type="submit" className="btn-gold rounded-xl px-5 py-2 text-sm font-extrabold">
                Add Lead
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
