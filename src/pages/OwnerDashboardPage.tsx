import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Download,
  FileSpreadsheet,
  Globe,
  ListChecks,
  ShieldCheck,
  Ship,
  TrendingUp,
  Warehouse,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateShipmentLandedCost,
  formatLakhCrore,
  formatPKR,
} from '../utils/format';
import { ModuleId } from '../types';
import { ExchangeRateBar } from '../components/ExchangeRateBar';
import { PageHeaderBanner } from '../components/PageHeaderBanner';

interface Props {
  onNavigate: (mod: ModuleId) => void;
}

export const OwnerDashboardPage: React.FC<Props> = ({ onNavigate }) => {
  const { state, advanceShipmentStage, notify } = useApp();
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(5); // Dec (current month)

  // 1. Godown Stock
  const godownMachines = state.machines.filter(
    (m) => m.status === 'Ready in Godown' || m.status === 'Booked'
  );
  const readyCount = state.machines.filter((m) => m.status === 'Ready in Godown').length;
  const bookedCount = state.machines.filter((m) => m.status === 'Booked').length;
  const godownValuePkr = godownMachines.reduce((s, m) => s + m.landedCostPkr, 0);

  // 2. On Ship / Port
  const inTransitShipments = state.shipments.filter((s) => !s.unloadedToGodown);
  const machinesInTransitCount = inTransitShipments.reduce((s, sh) => s + sh.quantity, 0);
  const inTransitValuePkr = inTransitShipments.reduce(
    (s, sh) => s + calculateShipmentLandedCost(sh).totalLandedPkr,
    0
  );

  // 3. Market Credit
  const marketCreditPkr = state.deals.reduce((sum, deal) => {
    const unpaid = deal.installments.reduce(
      (s, i) => s + Math.max(0, i.amountPkr - i.paidAmountPkr),
      0
    );
    return sum + unpaid;
  }, 0);
  const overdueItems = state.deals.flatMap((d) =>
    d.installments
      .filter((i) => i.status === 'Overdue')
      .map((i) => ({
        deal: d,
        inst: i,
        remaining: Math.max(0, i.amountPkr - i.paidAmountPkr),
      }))
  );

  // 4. Net Profit
  const closedDeals = state.deals.filter((d) => d.stage === 'Final Deal Done');
  const totalSalesRevenuePkr = closedDeals.reduce((s, d) => s + d.finalDealPricePkr, 0);
  const totalSoldLandedCostPkr = closedDeals.reduce((s, d) => {
    const unit = state.machines.find(
      (m) => m.id === d.machineUnitId || m.modelName === d.machineModel
    );
    return s + (unit?.landedCostPkr ?? Math.round(d.finalDealPricePkr * 0.8));
  }, 0);
  const grossMarginPkr = totalSalesRevenuePkr - totalSoldLandedCostPkr;
  const totalOfficeExpensesPkr = state.expenses.reduce((s, e) => s + e.amountPkr, 0);
  const netProfitPkr = grossMarginPkr - totalOfficeExpensesPkr;
  const netMarginPct =
    totalSalesRevenuePkr > 0 ? Math.round((netProfitPkr / totalSalesRevenuePkr) * 100) : 0;

  // Action Queue Data
  const lowStockParts = state.spareParts.filter((p) => p.quantity <= p.minStockAlert);
  const openTickets = state.repairTickets.filter((t) => t.status !== 'Resolved');
  const dispatchedUnits = state.machines.filter((m) => m.status === 'On the Way to Customer');
  const portClearingShipments = inTransitShipments.filter((s) => s.stage !== 'Cleared');

  const maxBar = Math.max(totalSalesRevenuePkr, 1);

  const fleetSegments = [
    { label: 'Ready in Godown', count: readyCount, color: '#10B981' },
    { label: 'Booked (Token In)', count: bookedCount, color: '#38BDF8' },
    { label: 'On Truck to Buyer', count: dispatchedUnits.length, color: '#F59E0B' },
    {
      label: 'Installed at Factory',
      count: state.machines.filter((m) => m.status === 'Installed at Factory').length,
      color: '#A78BFA',
    },
    {
      label: 'Under Repair',
      count: state.machines.filter((m) => m.status === 'Under Repair').length,
      color: '#F43F5E',
    },
  ];
  const totalFleet = Math.max(1, state.machines.length);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;

  const handleExportCsv = () => {
    const rows = [
      [`${state.company.name} — Executive Monthly Financial Summary (${state.company.ntnNumber})`],
      ['Metric', 'Amount (PKR)'],
      ['Godown Inventory Landed Value', String(godownValuePkr)],
      ['In-Transit / Port Cargo Value', String(inTransitValuePkr)],
      ['Market Credit (Balance Due)', String(marketCreditPkr)],
      ['Finalized Sales Revenue', String(totalSalesRevenuePkr)],
      ['Sold Machines Real Landed Cost', String(totalSoldLandedCostPkr)],
      ['Daily Office & Godown Expenses', String(totalOfficeExpensesPkr)],
      ['Exact Clean Net Profit', String(netProfitPkr)],
      [],
      ['Daily Expense Ledger', 'Category', 'Date', 'Paid By', 'Amount (PKR)'],
      ...state.expenses.map((e) => [e.description, e.category, e.date, e.paidBy, String(e.amountPkr)]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alrehman-executive-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Downloaded Executive Financial Report (CSV)');
  };

  return (
    <div className="space-y-6">
      <PageHeaderBanner
        partTag="DUBAI • PAKISTAN EXECUTIVE COMMAND"
        urduSubtitle="Executive Dashboard — 4 Big Numbers, Live Next Actions & Full Control"
        title="Boss / Owner Executive Command Center"
        description="Your live executive control room for imported machinery operations — see your 4 core numbers, follow your guided 'What To Do Next' priority queue, and act on every shipment, buyer payment, or warehouse alert in 1 click."
        actions={
          <>
            <button
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.08] px-3.5 py-2.5 text-xs font-bold text-white ring-1 ring-white/15 transition hover:bg-white/15"
            >
              <Download className="h-4 w-4 text-emerald-300" />
              Export CSV Report
            </button>
            <button
              onClick={() => onNavigate('overview')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.08] px-3.5 py-2.5 text-xs font-bold text-white ring-1 ring-white/15 transition hover:bg-white/15"
            >
              <Compass className="h-4 w-4 text-amber-300" />
              Platform Guide
            </button>
            <button
              onClick={() => onNavigate('expenses')}
              className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition"
            >
              <BookOpen className="h-4 w-4" />
              Daily Expense Book
            </button>
          </>
        }
        keyPoints={[
          {
            label: '1. Live KPIs',
            title: 'The 4 Big Business Numbers',
            detail:
              'Track exact warehouse stock value, machines at Karachi Port, market receivables due, and exact clean monthly net profit.',
            accent: 'amber',
          },
          {
            label: '2. Guided Next Steps',
            title: 'Know Exactly What To Do Next',
            detail:
              'Your live Priority Action Queue below lists overdue collections, port clearance steps, pending setups, and low-stock parts with 1-click actions.',
            accent: 'emerald',
          },
          {
            label: '3. Privacy Lock Security',
            title: 'Owner-Exclusive Financial View',
            detail:
              'Sales, Warehouse, and Technician logins are strictly blocked from seeing foreign purchase costs, margins, or office ledgers.',
            accent: 'blue',
          },
        ]}
      />

      <ExchangeRateBar />

      {/* 4 EXECUTIVE BIG NUMBERS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 tabular-nums">
        <button
          onClick={() => onNavigate('godown')}
          className="group dubai-card relative overflow-hidden rounded-2xl p-5 text-left transition hover:-translate-y-0.5 hover:border-sky-400/50"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-400 to-blue-600" />
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-400 ring-1 ring-sky-400/30">
              <Warehouse className="h-5 w-5" />
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-bold text-slate-300 group-hover:bg-sky-500 group-hover:text-slate-950">
              Open Stock <ArrowUpRight className="h-3 w-3" />
            </span>
          </div>
          <div className="mt-4 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            1. In Godown Right Now
          </div>
          <div className="font-display mt-1 text-2xl font-extrabold text-white">
            {godownMachines.length} Machines
          </div>
          <div className="mt-1 text-base font-extrabold text-sky-300">
            {formatLakhCrore(godownValuePkr)}
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
            <span>{formatPKR(godownValuePkr)}</span>
            <span className="font-bold text-emerald-400">
              {readyCount} Ready • {bookedCount} Booked
            </span>
          </div>
        </button>

        <button
          onClick={() => onNavigate('shipping')}
          className="group dubai-card relative overflow-hidden rounded-2xl p-5 text-left transition hover:-translate-y-0.5 hover:border-amber-400/50"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-300 to-orange-500" />
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-400 ring-1 ring-amber-400/30">
              <Ship className="h-5 w-5" />
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-bold text-slate-300 group-hover:bg-amber-400 group-hover:text-slate-950">
              Track Port <ArrowUpRight className="h-3 w-3" />
            </span>
          </div>
          <div className="mt-4 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            2. On Ship / Port Customs
          </div>
          <div className="font-display mt-1 text-2xl font-extrabold text-white">
            {machinesInTransitCount} Machines
          </div>
          <div className="mt-1 text-base font-extrabold text-amber-300">
            {inTransitShipments.length} Active Containers
          </div>
          <div className="mt-1.5 text-[11px] text-slate-400">
            Est. Landed:{' '}
            <strong className="text-slate-200">{formatLakhCrore(inTransitValuePkr)}</strong>
          </div>
        </button>

        <button
          onClick={() => onNavigate('sales')}
          className="group dubai-card relative overflow-hidden rounded-2xl p-5 text-left transition hover:-translate-y-0.5 hover:border-rose-400/50"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 to-pink-500" />
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400 ring-1 ring-rose-400/30">
              <Banknote className="h-5 w-5" />
            </span>
            {overdueItems.length > 0 ? (
              <span className="rounded-full bg-rose-500/20 px-2.5 py-1 text-[11px] font-extrabold text-rose-400 ring-1 ring-rose-400/35">
                {overdueItems.length} Overdue
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-bold text-slate-300">
                Collect <ArrowUpRight className="h-3 w-3" />
              </span>
            )}
          </div>
          <div className="mt-4 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            3. Market Credit (Balance Due)
          </div>
          <div className="font-display mt-1 text-2xl font-extrabold text-rose-400">
            {formatLakhCrore(marketCreditPkr)}
          </div>
          <div className="mt-1 text-xs font-bold text-slate-200">{formatPKR(marketCreditPkr)}</div>
          <div className="mt-1.5 text-[11px] text-slate-400">
            Pending buyer installments &amp; balances
          </div>
        </button>

        <div className="dubai-card-gold relative overflow-hidden rounded-2xl p-5">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-300 via-emerald-400 to-teal-400" />
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/35">
              <TrendingUp className="h-5 w-5" />
            </span>
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-extrabold text-emerald-400 ring-1 ring-emerald-400/35">
              {netMarginPct}% NET MARGIN
            </span>
          </div>
          <div className="mt-4 text-[11px] font-extrabold uppercase tracking-wider text-amber-300/90">
            4. Exact Clean Net Profit
          </div>
          <div className="font-display mt-1 text-2xl font-extrabold text-emerald-400">
            {formatLakhCrore(netProfitPkr)}
          </div>
          <div className="mt-1 text-xs font-bold text-white">{formatPKR(netProfitPkr)}</div>
          <div className="mt-1.5 text-[11px] text-slate-300">Sales − Real Cost − Office Ledger</div>
        </div>
      </div>

      {/* NEW: GUIDED EXECUTIVE WORKFLOW — "WHAT TO DO NEXT TODAY" + QUICK LAUNCHERS */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Priority Action Queue */}
        <div className="dubai-card-gold rounded-2xl p-6 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/20 text-amber-400 ring-1 ring-amber-400/35">
                <ListChecks className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-extrabold text-white">
                  Today&apos;s Priority Action Queue — What To Do Next
                </h2>
                <p className="text-xs text-slate-400">
                  Step-by-step operational actions ranked by urgency. Click any button to execute.
                </p>
              </div>
            </div>
            <span className="rounded-full bg-amber-400/15 px-3 py-1 text-[11px] font-extrabold text-amber-300 ring-1 ring-amber-400/30">
              Guided Executive Flow
            </span>
          </div>

          <div className="space-y-3">
            {/* Step 1: Overdue Payment Recovery */}
            {overdueItems.map((item) => (
              <div
                key={item.inst.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/35 bg-rose-500/10 p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-500 text-xs font-extrabold text-white">
                    1
                  </span>
                  <div>
                    <div className="text-sm font-extrabold text-white">
                      Collect Overdue Payment: {item.deal.companyName} (
                      <span className="text-rose-400">{formatLakhCrore(item.remaining)}</span>)
                    </div>
                    <div className="text-xs text-slate-300">
                      {item.inst.label} was due {item.inst.dueDate} for {item.deal.machineModel}.
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onNavigate('sales')}
                  className="rounded-xl bg-rose-500 px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-rose-400"
                >
                  Collect / Send Reminder →
                </button>
              </div>
            ))}

            {/* Step 2: Advance Port Clearance directly from dashboard */}
            {portClearingShipments.slice(0, 1).map((ship) => (
              <div
                key={ship.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/35 bg-amber-400/10 p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-xs font-extrabold text-slate-950">
                    2
                  </span>
                  <div>
                    <div className="text-sm font-extrabold text-white">
                      Advance Port Clearance: Container {ship.containerNo} ({ship.stage})
                    </div>
                    <div className="text-xs text-slate-300">
                      {ship.quantity}× {ship.machineModel} at {ship.portName} (ETA {ship.etaDate}).
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => advanceShipmentStage(ship.id)}
                    className="btn-gold rounded-xl px-3.5 py-2 text-xs font-extrabold"
                  >
                    Advance Stage Now ✓
                  </button>
                  <button
                    onClick={() => onNavigate('shipping')}
                    className="rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-bold text-slate-200 hover:bg-white/15"
                  >
                    Inspect
                  </button>
                </div>
              </div>
            ))}

            {/* Step 3: Complete Commissioning & Start Warranty */}
            {dispatchedUnits.slice(0, 1).map((unit) => (
              <div
                key={unit.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-400/30 bg-sky-500/10 p-4"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-500 text-xs font-extrabold text-slate-950">
                    3
                  </span>
                  <div>
                    <div className="text-sm font-extrabold text-white">
                      Complete Factory Setup &amp; Start Warranty: {unit.serialNumber}
                    </div>
                    <div className="text-xs text-slate-300">
                      {unit.modelName} is dispatched to {unit.customerName} — capture buyer digital
                      sign-off next.
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onNavigate('service')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-sky-400"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Open Setup Checklist →
                </button>
              </div>
            ))}

            {/* Step 4: Low Spare Parts */}
            {lowStockParts.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-xs font-extrabold text-emerald-400 ring-1 ring-emerald-400/30">
                    4
                  </span>
                  <div>
                    <div className="text-sm font-extrabold text-white">
                      Restock {lowStockParts.length} Critical Spare Parts Running Low
                    </div>
                    <div className="text-xs text-slate-400">
                      {lowStockParts.map((p) => `${p.name.split('(')[0].trim()} (${p.quantity} left)`).join(' • ')}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onNavigate('godown')}
                  className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400"
                >
                  Restock Parts →
                </button>
              </div>
            )}

            {overdueItems.length === 0 &&
              portClearingShipments.length === 0 &&
              dispatchedUnits.length === 0 &&
              lowStockParts.length === 0 && (
                <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm font-bold text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                  All urgent operational actions are completed! Your business is running cleanly.
                </div>
              )}
          </div>
        </div>

        {/* Quick Executive Launchers */}
        <div className="dubai-card rounded-2xl p-6 lg:col-span-4">
          <h2 className="font-display text-base font-extrabold text-white">
            Quick Executive Launchers
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Start any common daily workflow in 1 click
          </p>

          <div className="mt-4 grid gap-2.5">
            {[
              {
                label: 'Order New Machine Abroad',
                sub: 'Create PO in USD / Yuan / EUR',
                mod: 'buying' as ModuleId,
                icon: <Globe className="h-4 w-4 text-sky-400" />,
              },
              {
                label: 'Calculate Exact Landed Cost',
                sub: 'Abroad + Freight + Customs + Truck',
                mod: 'shipping' as ModuleId,
                icon: <Calculator className="h-4 w-4 text-amber-400" />,
              },
              {
                label: 'Generate WhatsApp Rate Sheet',
                sub: '1-click branded buyer quotation',
                mod: 'sales' as ModuleId,
                icon: <FileSpreadsheet className="h-4 w-4 text-emerald-400" />,
              },
              {
                label: 'Scan / Print Machine QR Sticker',
                sub: 'Check warehouse bay & serial ID',
                mod: 'godown' as ModuleId,
                icon: <Warehouse className="h-4 w-4 text-violet-400" />,
              },
              {
                label: 'Log Daily Office Expense',
                sub: 'Rent, salaries, power & travel',
                mod: 'expenses' as ModuleId,
                icon: <BookOpen className="h-4 w-4 text-rose-400" />,
              },
            ].map((act) => (
              <button
                key={act.label}
                onClick={() => onNavigate(act.mod)}
                className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3 text-left transition hover:border-amber-400/45 hover:bg-amber-400/10"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] ring-1 ring-white/10">
                    {act.icon}
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-white">{act.label}</div>
                    <div className="text-[11px] text-slate-400">{act.sub}</div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-amber-400" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live 5-Stage Global Pipeline */}
      <div className="dubai-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-amber-300">
              End-to-End Business Flow — Click Any Stage
            </h2>
            <p className="text-xs text-slate-400">
              Foreign Factory → Karachi Port → Warehouse Stock → Buyer Deal → Factory Setup
            </p>
          </div>
          <button
            onClick={() => onNavigate('overview')}
            className="text-xs font-bold text-amber-300 hover:underline"
          >
            Full Business Blueprint →
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            {
              mod: 'buying' as ModuleId,
              step: 'STAGE 1',
              title: 'Foreign Orders',
              val: `${state.purchaseOrders.length} POs`,
              sub: `${state.suppliers.length} Global Factories`,
              icon: <Globe className="h-4 w-4 text-sky-400" />,
            },
            {
              mod: 'shipping' as ModuleId,
              step: 'STAGE 2',
              title: 'Ship & Port Customs',
              val: `${inTransitShipments.length} Containers`,
              sub: `${machinesInTransitCount} units coming`,
              icon: <Ship className="h-4 w-4 text-amber-400" />,
            },
            {
              mod: 'godown' as ModuleId,
              step: 'STAGE 3',
              title: 'Warehouse & QR',
              val: `${readyCount} Ready`,
              sub: `${lowStockParts.length} parts low`,
              icon: <Warehouse className="h-4 w-4 text-emerald-400" />,
            },
            {
              mod: 'sales' as ModuleId,
              step: 'STAGE 4',
              title: 'Sales & Quotes',
              val: `${state.deals.length} Buyers`,
              sub: `${closedDeals.length} closed deals`,
              icon: <TrendingUp className="h-4 w-4 text-sky-300" />,
            },
            {
              mod: 'service' as ModuleId,
              step: 'STAGE 5',
              title: 'Setup & Warranty',
              val: `${openTickets.length} Tickets`,
              sub: 'Sign-off & timers',
              icon: <Wrench className="h-4 w-4 text-violet-400" />,
            },
          ].map((node) => (
            <button
              key={node.step}
              onClick={() => onNavigate(node.mod)}
              className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-left transition hover:border-amber-400/45 hover:bg-white/[0.07]"
            >
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  {node.icon}
                  {node.step}
                </div>
                <div className="mt-1 text-xs font-bold text-slate-200">{node.title}</div>
                <div className="font-display text-base font-extrabold text-white">{node.val}</div>
                <div className="text-[11px] text-slate-400">{node.sub}</div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-amber-300" />
            </button>
          ))}
        </div>
      </div>

      {/* Charts Row: P&L + Fleet Donut */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="dubai-card rounded-2xl p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-extrabold text-white">
                Monthly Profit &amp; Loss Statement (PKR)
              </h2>
              <p className="text-xs text-slate-400">
                Real-time profit breakdown — Sales minus Landed Cost minus Daily Ledger
              </p>
            </div>
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-300 ring-1 ring-emerald-400/30">
              Live Auto-Calculated
            </span>
          </div>

          <div className="mt-6 space-y-5 tabular-nums">
            <div>
              <div className="mb-1.5 flex justify-between text-xs font-bold">
                <span className="text-slate-300">
                  Sales Revenue ({closedDeals.length} Finalized Machine Deals)
                </span>
                <span className="text-sky-300">
                  {formatPKR(totalSalesRevenuePkr)} ({formatLakhCrore(totalSalesRevenuePkr)})
                </span>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-blue-600"
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs font-bold">
                <span className="text-slate-300">
                  Minus: Real Landed Machine Cost (Abroad + Freight + Customs + Truck)
                </span>
                <span className="text-amber-300">
                  - {formatPKR(totalSoldLandedCostPkr)} ({formatLakhCrore(totalSoldLandedCostPkr)})
                </span>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400"
                  style={{ width: `${Math.round((totalSoldLandedCostPkr / maxBar) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-xs font-bold">
                <span className="text-slate-300">
                  Minus: Daily Office &amp; Warehouse Ledger ({state.expenses.length} entries)
                </span>
                <span className="text-rose-400">
                  - {formatPKR(totalOfficeExpensesPkr)} ({formatLakhCrore(totalOfficeExpensesPkr)})
                </span>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-600 to-pink-500"
                  style={{
                    width: `${Math.max(5, Math.round((totalOfficeExpensesPkr / maxBar) * 100))}%`,
                  }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                    Final Clean Net Profit (This Month)
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Gross Machine Margin: {formatLakhCrore(grossMarginPkr)} − Office Costs:{' '}
                    {formatLakhCrore(totalOfficeExpensesPkr)}
                  </div>
                </div>
                <div className="font-display text-2xl font-extrabold text-emerald-400">
                  {formatLakhCrore(netProfitPkr)}
                  <div className="text-right text-xs font-semibold text-white">
                    {formatPKR(netProfitPkr)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="dubai-card rounded-2xl p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-extrabold text-white">
                Machinery Fleet Distribution
              </h2>
              <p className="text-xs text-slate-400">Live status of every QR-tagged machine</p>
            </div>
            <button
              onClick={() => onNavigate('godown')}
              className="text-xs font-bold text-amber-300 hover:underline"
            >
              Inspect All →
            </button>
          </div>

          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
              <svg viewBox="0 0 140 140" className="h-36 w-36 -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="rgba(148,163,184,0.2)"
                  strokeWidth="16"
                />
                {fleetSegments.map((seg) => {
                  const segLength = (seg.count / totalFleet) * circumference;
                  const dashArray = `${segLength} ${circumference - segLength}`;
                  const dashOffset = -runningOffset;
                  runningOffset += segLength;
                  if (seg.count === 0) return null;
                  return (
                    <circle
                      key={seg.label}
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="16"
                      strokeDasharray={dashArray}
                      strokeDashoffset={dashOffset}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-2xl font-extrabold text-white tabular-nums">
                  {state.machines.length}
                </span>
                <span className="text-[10px] font-bold uppercase text-slate-400">Units</span>
              </div>
            </div>

            <div className="w-full space-y-2.5 text-xs">
              {fleetSegments.map((seg) => (
                <div key={seg.label} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold text-slate-300">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: seg.color }}
                    />
                    {seg.label}
                  </span>
                  <span className="font-extrabold text-white tabular-nums">
                    {seg.count} ({Math.round((seg.count / totalFleet) * 100)}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 6-Month BMA-Style Institutional Financial Trend Chart */}
      {(() => {
        const monthlySeries = [
          { month: 'Jul', rev: 8800000, cost: 7200000, exp: 760000 },
          { month: 'Aug', rev: 11200000, cost: 9050000, exp: 810000 },
          { month: 'Sep', rev: 9600000, cost: 7850000, exp: 790000 },
          { month: 'Oct', rev: 14100000, cost: 11300000, exp: 840000 },
          { month: 'Nov', rev: 12400000, cost: 9950000, exp: 825000 },
          {
            month: 'Dec',
            rev: totalSalesRevenuePkr,
            cost: totalSoldLandedCostPkr,
            exp: totalOfficeExpensesPkr,
          },
        ];
        const peakRev = Math.max(...monthlySeries.map((m) => m.rev), 1);
        const focused = monthlySeries[selectedMonthIdx] ?? monthlySeries[5];
        const focusedProfit = focused.rev - focused.cost - focused.exp;
        const collectionRate = Math.round(
          (state.deals.reduce(
            (s, d) => s + d.installments.reduce((x, i) => x + i.paidAmountPkr, 0),
            0
          ) /
            Math.max(
              1,
              state.deals.reduce(
                (s, d) => s + d.installments.reduce((x, i) => x + i.amountPkr, 0),
                0
              )
            )) *
            100
        );

        return (
          <div className="dubai-card rounded-2xl p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-amber-400" />
                  <h2 className="font-display text-base font-extrabold text-white">
                    6-Month Financial Performance &amp; Margin Analytics (Jul – Dec)
                  </h2>
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  Click any month bar to inspect Revenue, Real Landed Cost &amp; Net Profit
                </p>
              </div>

              <div className="flex flex-wrap gap-2 text-xs tabular-nums">
                <div className="rounded-xl bg-white/[0.05] px-3 py-1.5 ring-1 ring-white/10">
                  <span className="text-slate-400">Focused ({focused.month}): </span>
                  <strong className="text-sky-400">Rev {formatLakhCrore(focused.rev)}</strong>
                  <span className="mx-1.5 text-slate-600">•</span>
                  <strong className="text-emerald-400">
                    Profit {formatLakhCrore(focusedProfit)}
                  </strong>
                </div>
                <div className="rounded-xl bg-emerald-500/15 px-3 py-1.5 font-bold text-emerald-400 ring-1 ring-emerald-400/30">
                  Cash Collection Rate: {collectionRate}%
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-6 items-end gap-3 sm:gap-5">
              {monthlySeries.map((m, idx) => {
                const revH = Math.max(12, Math.round((m.rev / peakRev) * 140));
                const costH = Math.max(10, Math.round((m.cost / peakRev) * 140));
                const profit = Math.max(0, m.rev - m.cost - m.exp);
                const profH = Math.max(8, Math.round((profit / peakRev) * 140));
                const isSelected = idx === selectedMonthIdx;

                return (
                  <button
                    key={m.month}
                    onClick={() => setSelectedMonthIdx(idx)}
                    className={`group flex flex-col items-center rounded-2xl p-2 transition ${
                      isSelected
                        ? 'bg-amber-400/15 ring-1 ring-amber-400/45'
                        : 'hover:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex h-36 items-end gap-1 sm:gap-1.5">
                      <div
                        style={{ height: `${revH}px` }}
                        className="w-3 rounded-t-md bg-gradient-to-t from-blue-600 to-sky-400 transition-all sm:w-4"
                        title={`Revenue: ${formatLakhCrore(m.rev)}`}
                      />
                      <div
                        style={{ height: `${costH}px` }}
                        className="w-3 rounded-t-md bg-gradient-to-t from-amber-600 to-amber-300 transition-all sm:w-4"
                        title={`Landed Cost: ${formatLakhCrore(m.cost)}`}
                      />
                      <div
                        style={{ height: `${profH}px` }}
                        className="w-3 rounded-t-md bg-gradient-to-t from-emerald-600 to-emerald-400 transition-all sm:w-4"
                        title={`Net Profit: ${formatLakhCrore(profit)}`}
                      />
                    </div>
                    <span
                      className={`mt-2 text-xs font-extrabold ${
                        isSelected ? 'text-amber-300' : 'text-slate-400'
                      }`}
                    >
                      {m.month}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-5 border-t border-white/10 pt-3 text-[11px] font-semibold text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-sky-400" />
                Sales Revenue
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
                Real Landed Cost
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
                Clean Net Profit
              </span>
            </div>
          </div>
        );
      })()}

      {/* Bottom Row: Live Staff Activity Audit Trail + Recent Daily Ledger */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="dubai-card rounded-2xl p-5 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <h3 className="font-display text-base font-extrabold text-white">
                Live Staff Activity Audit Log
              </h3>
            </div>
            <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-300">
              Accountability Trail
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Every payment, shipment update, and expense is automatically logged with staff identity
          </p>
          <div className="mt-3 divide-y divide-white/10 text-xs">
            {(state.auditLogs ?? []).slice(0, 5).map((log) => (
              <div key={log.id} className="flex items-start justify-between gap-3 py-2.5">
                <div>
                  <div className="font-bold text-white">{log.action}</div>
                  <div className="mt-0.5 text-slate-400">
                    <span className="font-semibold text-amber-300">{log.actorName}</span> (
                    {log.actorRole})
                  </div>
                </div>
                <span className="shrink-0 font-mono-code text-[10px] text-slate-400">
                  {log.timestamp}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="dubai-card rounded-2xl p-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-extrabold text-white">
                Recent Daily Expense Ledger
              </h3>
              <p className="text-xs text-slate-400">
                Rent, staff salaries, electricity &amp; mechanic travel
              </p>
            </div>
            <button
              onClick={() => onNavigate('expenses')}
              className="btn-gold rounded-xl px-3.5 py-1.5 text-xs font-extrabold"
            >
              + Add Expense
            </button>
          </div>
          <div className="mt-3 divide-y divide-white/10 text-xs">
            {state.expenses.slice(0, 5).map((exp) => (
              <div key={exp.id} className="flex items-center justify-between py-2.5">
                <div>
                  <div className="font-bold text-white">{exp.description}</div>
                  <div className="mt-0.5 text-slate-400">
                    {exp.date} •{' '}
                    <span className="rounded bg-white/[0.08] px-1.5 py-0.5 font-semibold text-amber-200">
                      {exp.category}
                    </span>{' '}
                    • {exp.paidBy}
                  </div>
                </div>
                <span className="font-extrabold text-rose-400 tabular-nums">
                  -{formatPKR(exp.amountPkr)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
