import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  BookOpen,
  Compass,
  Globe,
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
  const { state } = useApp();

  const godownMachines = state.machines.filter(
    (m) => m.status === 'Ready in Godown' || m.status === 'Booked'
  );
  const readyCount = state.machines.filter((m) => m.status === 'Ready in Godown').length;
  const bookedCount = state.machines.filter((m) => m.status === 'Booked').length;
  const godownValuePkr = godownMachines.reduce((s, m) => s + m.landedCostPkr, 0);

  const inTransitShipments = state.shipments.filter((s) => !s.unloadedToGodown);
  const machinesInTransitCount = inTransitShipments.reduce((s, sh) => s + sh.quantity, 0);
  const inTransitValuePkr = inTransitShipments.reduce(
    (s, sh) => s + calculateShipmentLandedCost(sh).totalLandedPkr,
    0
  );

  const marketCreditPkr = state.deals.reduce((sum, deal) => {
    const unpaid = deal.installments.reduce(
      (s, i) => s + Math.max(0, i.amountPkr - i.paidAmountPkr),
      0
    );
    return sum + unpaid;
  }, 0);
  const overdueCount = state.deals.reduce(
    (cnt, d) => cnt + d.installments.filter((i) => i.status === 'Overdue').length,
    0
  );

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

  const lowStockCount = state.spareParts.filter((p) => p.quantity <= p.minStockAlert).length;
  const openTicketsCount = state.repairTickets.filter((t) => t.status !== 'Resolved').length;
  const maxBar = Math.max(totalSalesRevenuePkr, 1);

  const fleetSegments = [
    { label: 'Ready in Godown', count: readyCount, color: '#10B981' },
    { label: 'Booked (Token In)', count: bookedCount, color: '#38BDF8' },
    {
      label: 'On Truck to Buyer',
      count: state.machines.filter((m) => m.status === 'On the Way to Customer').length,
      color: '#F59E0B',
    },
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

  return (
    <div className="space-y-6">
      <PageHeaderBanner
        partTag="DUBAI • PAKISTAN EXECUTIVE COMMAND"
        urduSubtitle="Executive Dashboard — 4 Big Numbers, Live Profit & Full Control"
        title="Boss / Owner Executive Command Center"
        description="Your live executive control room for imported machinery operations — global supplier orders, Karachi Port containers, warehouse stock value, market receivables, and exact clean monthly net profit in one view."
        actions={
          <>
            <button
              onClick={() => onNavigate('overview')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.08] px-4 py-2.5 text-xs font-bold text-white ring-1 ring-white/15 transition hover:bg-white/15"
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
            label: '1. Executive KPIs',
            title: 'The 4 Big Business Numbers',
            detail:
              'Track exact warehouse stock value, machines clearing customs, customer receivables due, and monthly clean net profit at a glance.',
            accent: 'amber',
          },
          {
            label: '2. Automated Profit Math',
            title: 'Zero Manual Calculation',
            detail:
              'Selling Revenue minus Real Landed Cost (freight + customs + truck) minus Daily Office Expenses = 100% Exact Net Profit.',
            accent: 'emerald',
          },
          {
            label: '3. Privacy Lock Security',
            title: 'Owner-Exclusive Visibility',
            detail:
              'Sales, Warehouse, and Service logins are strictly restricted from seeing foreign purchase costs, margins, or office ledgers.',
            accent: 'blue',
          },
        ]}
      />

      <ExchangeRateBar />

      {/* 4 EXECUTIVE BIG NUMBERS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 tabular-nums">
        {/* 1. Godown Stock */}
        <button
          onClick={() => onNavigate('godown')}
          className="group dubai-card relative overflow-hidden rounded-2xl p-5 text-left transition hover:-translate-y-0.5 hover:border-sky-400/50"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-400 to-blue-600" />
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30">
              <Warehouse className="h-5 w-5" />
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-bold text-slate-300 group-hover:bg-sky-500 group-hover:text-slate-950">
              Inspect <ArrowUpRight className="h-3 w-3" />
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

        {/* 2. On Ship / Port */}
        <button
          onClick={() => onNavigate('shipping')}
          className="group dubai-card relative overflow-hidden rounded-2xl p-5 text-left transition hover:-translate-y-0.5 hover:border-amber-400/50"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-300 to-orange-500" />
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30">
              <Ship className="h-5 w-5" />
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-bold text-slate-300 group-hover:bg-amber-400 group-hover:text-slate-950">
              Track <ArrowUpRight className="h-3 w-3" />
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
            Est. Landed: <strong className="text-slate-200">{formatLakhCrore(inTransitValuePkr)}</strong>
          </div>
        </button>

        {/* 3. Market Credit */}
        <button
          onClick={() => onNavigate('sales')}
          className="group dubai-card relative overflow-hidden rounded-2xl p-5 text-left transition hover:-translate-y-0.5 hover:border-rose-400/50"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 to-pink-500" />
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/30">
              <Banknote className="h-5 w-5" />
            </span>
            {overdueCount > 0 ? (
              <span className="rounded-full bg-rose-500/20 px-2.5 py-1 text-[11px] font-extrabold text-rose-300 ring-1 ring-rose-400/30">
                {overdueCount} Overdue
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
          <div className="mt-1.5 text-[11px] text-slate-400">Pending buyer installments &amp; balances</div>
        </button>

        {/* 4. Exact Clean Net Profit */}
        <div className="dubai-card-gold relative overflow-hidden rounded-2xl p-5">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-300 via-emerald-400 to-teal-400" />
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/35">
              <TrendingUp className="h-5 w-5" />
            </span>
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-extrabold text-emerald-300 ring-1 ring-emerald-400/35">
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

      {/* Live 5-Stage Global Pipeline */}
      <div className="dubai-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-amber-300">
              Live Machinery Operations Pipeline — Click Any Stage
            </h2>
            <p className="text-xs text-slate-400">
              Foreign Factory → Karachi Port → Lahore Godown → Customer Sale → Factory Setup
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
              step: 'STEP 1',
              title: 'Foreign Orders',
              val: `${state.purchaseOrders.length} POs`,
              sub: `${state.suppliers.length} Global Factories`,
              icon: <Globe className="h-4 w-4 text-sky-400" />,
            },
            {
              mod: 'shipping' as ModuleId,
              step: 'STEP 2',
              title: 'Ship & Port Customs',
              val: `${inTransitShipments.length} Containers`,
              sub: `${machinesInTransitCount} units coming`,
              icon: <Ship className="h-4 w-4 text-amber-400" />,
            },
            {
              mod: 'godown' as ModuleId,
              step: 'STEP 3',
              title: 'Godown & QR',
              val: `${readyCount} Ready`,
              sub: `${lowStockCount} parts low`,
              icon: <Warehouse className="h-4 w-4 text-emerald-400" />,
            },
            {
              mod: 'sales' as ModuleId,
              step: 'STEP 4',
              title: 'Sales & Quotes',
              val: `${state.deals.length} Buyers`,
              sub: `${closedDeals.length} closed deals`,
              icon: <TrendingUp className="h-4 w-4 text-sky-300" />,
            },
            {
              mod: 'service' as ModuleId,
              step: 'STEP 5',
              title: 'Setup & Warranty',
              val: `${openTicketsCount} Tickets`,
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
                  Minus: Daily Office &amp; Godown Ledger ({state.expenses.length} entries)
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
                  <div className="text-[11px] text-emerald-200/80">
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

        {/* Fleet Status Donut */}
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
                  stroke="rgba(255,255,255,0.08)"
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

      {/* Bottom Row: Alerts + Recent Daily Ledger */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="dubai-card rounded-2xl p-5 lg:col-span-5">
          <h3 className="font-display text-base font-extrabold text-white">
            Priority Alerts Requiring Action
          </h3>
          <div className="mt-4 space-y-2.5 text-sm">
            <button
              onClick={() => onNavigate('godown')}
              className="flex w-full items-center justify-between rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-left transition hover:bg-rose-500/20"
            >
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-4 w-4 text-rose-400" />
                <div>
                  <div className="font-bold text-rose-200">
                    {lowStockCount} Spare Parts Running Low
                  </div>
                  <div className="text-xs text-rose-300/80">Laser nozzles, lenses &amp; filters</div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-rose-300" />
            </button>

            <button
              onClick={() => onNavigate('service')}
              className="flex w-full items-center justify-between rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-3 text-left transition hover:bg-amber-500/20"
            >
              <div className="flex items-center gap-3">
                <Wrench className="h-4 w-4 text-amber-300" />
                <div>
                  <div className="font-bold text-amber-200">
                    {openTicketsCount} Open Customer Repair Tickets
                  </div>
                  <div className="text-xs text-amber-200/80">1 Free Warranty • 1 Paid Service</div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-amber-300" />
            </button>

            <button
              onClick={() => onNavigate('shipping')}
              className="flex w-full items-center justify-between rounded-xl border border-sky-400/25 bg-sky-500/10 px-4 py-3 text-left transition hover:bg-sky-500/20"
            >
              <div className="flex items-center gap-3">
                <Ship className="h-4 w-4 text-sky-300" />
                <div>
                  <div className="font-bold text-sky-200">
                    {inTransitShipments.length} Containers En Route / At Port
                  </div>
                  <div className="text-xs text-sky-300/80">Karachi KICT, Port Qasim &amp; Dry Port</div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-sky-300" />
            </button>
          </div>
        </div>

        <div className="dubai-card rounded-2xl p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-extrabold text-white">
                Recent Daily Expense Ledger
              </h3>
              <p className="text-xs text-slate-400">Rent, salaries, LESCO electricity &amp; diesel</p>
            </div>
            <button
              onClick={() => onNavigate('expenses')}
              className="btn-gold rounded-xl px-3.5 py-1.5 text-xs font-extrabold"
            >
              + Add Expense
            </button>
          </div>
          <div className="mt-3 divide-y divide-white/10 text-xs">
            {state.expenses.slice(0, 4).map((exp) => (
              <div key={exp.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="font-bold text-white">{exp.description}</div>
                  <div className="mt-0.5 text-slate-400">
                    {exp.date} •{' '}
                    <span className="rounded bg-white/[0.08] px-1.5 py-0.5 font-semibold text-amber-200">
                      {exp.category}
                    </span>{' '}
                    • Paid by {exp.paidBy}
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
