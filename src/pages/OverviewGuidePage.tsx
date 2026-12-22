import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Cloud,
  Coins,
  Crown,
  Globe,
  LayoutDashboard,
  Lock,
  ShieldCheck,
  Ship,
  Smartphone,
  TrendingUp,
  Warehouse,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLE_ORDER, ROLE_PROFILES } from '../data/roles';
import { ModuleId, UserRole } from '../types';
import { useNavBack } from '../context/NavContext';

interface Props {
  onNavigate: (mod: ModuleId) => void;
}

const ROLE_ICON: Record<UserRole, React.ReactNode> = {
  owner: <Crown className="h-5 w-5" />,
  importer: <Ship className="h-5 w-5" />,
  godown: <Warehouse className="h-5 w-5" />,
  sales: <TrendingUp className="h-5 w-5" />,
  technician: <Wrench className="h-5 w-5" />,
};

export const OverviewGuidePage: React.FC<Props> = ({ onNavigate }) => {
  const { state, currentRole, setCurrentRole } = useApp();
  const { canGoBack, backLabel, goBack } = useNavBack();
  const activeProfile = ROLE_PROFILES[currentRole];

  const lifecycleSteps: Array<{
    step: string;
    module: ModuleId;
    title: string;
    subtitle: string;
    whatYouEnter: string;
    whatYouGet: string;
    liveMetric: string;
    icon: React.ReactNode;
    accent: string;
  }> = [
    {
      step: 'PART 1',
      module: 'buying',
      title: 'Foreign Buying (Suppliers & POs)',
      subtitle: 'Global Factory Orders & Overseas Payments',
      whatYouEnter:
        'Foreign factory details (China, Germany, Turkey, Japan), machine quantity, unit price in USD / CNY / EUR, and Token / TT / LC wires.',
      whatYouGet:
        'Never lose track of what was ordered abroad or how much foreign currency has been wired to each factory.',
      liveMetric: `${state.suppliers.length} Factories • ${state.purchaseOrders.length} Active POs`,
      icon: <Globe className="h-5 w-5" />,
      accent: 'bg-sky-500/20 text-sky-300 ring-sky-400/35',
    },
    {
      step: 'PART 2',
      module: 'shipping',
      title: 'Shipping, Port & Real Cost Calculator',
      subtitle: 'Customs Clearance, Vault & Exact Landed Cost',
      whatYouEnter:
        'Container ID, shipping stage, sea/air freight, port customs duties & taxes, clearing agent fees, and local truck rent to warehouse.',
      whatYouGet:
        'Calculates exact final landed cost per machine in PKR (e.g. 5 Lakh + 1 Lakh = 6 Lakh) so you never sell at a loss.',
      liveMetric: `${state.shipments.length} Containers • ${state.documents.length} Vault Docs`,
      icon: <Ship className="h-5 w-5" />,
      accent: 'bg-amber-400/20 text-amber-300 ring-amber-400/35',
    },
    {
      step: 'PART 3',
      module: 'godown',
      title: 'Warehouse Stock & QR Stickers',
      subtitle: 'Serialized Inventory & Spare Parts Alerts',
      whatYouEnter:
        'Unique Serial/QR sticker per unloaded machine, warehouse bay/shelf location, live dispatch status, and spare parts stock count.',
      whatYouGet:
        'Prevents theft and missing parts, scans container & cost in 1 tap on mobile, and triggers automatic low-stock alerts.',
      liveMetric: `${state.machines.length} Machines • ${state.spareParts.filter((p) => p.quantity <= p.minStockAlert).length} Low Parts`,
      icon: <Warehouse className="h-5 w-5" />,
      accent: 'bg-emerald-500/20 text-emerald-300 ring-emerald-400/35',
    },
    {
      step: 'PART 4',
      module: 'sales',
      title: 'Local Sales CRM & Installments',
      subtitle: 'Buyer Pipeline, WhatsApp Quotes & Recovery',
      whatYouEnter:
        'Customer details, phone/WhatsApp, quoted price, buyer discount, warranty period, and cash or monthly installment schedule.',
      whatYouGet:
        'Generates a 1-click branded Rate Sheet for WhatsApp/Print and sends timely payment reminders on due dates.',
      liveMetric: `${state.deals.length} Buyer Deals`,
      icon: <TrendingUp className="h-5 w-5" />,
      accent: 'bg-blue-500/20 text-blue-300 ring-blue-400/35',
    },
    {
      step: 'PART 5',
      module: 'service',
      title: 'Machine Setup & Warranty Service',
      subtitle: 'Commissioning Sign-Off, Timers & Repairs',
      whatYouEnter:
        '5-point technician setup checklist, customer digital signature on screen, warranty duration (1–2 years), and breakdown tickets.',
      whatYouGet:
        'Automatically starts the warranty countdown upon sign-off and instantly flags repair tickets as FREE (under warranty) or PAID.',
      liveMetric: `${state.repairTickets.length} Service Tickets`,
      icon: <Wrench className="h-5 w-5" />,
      accent: 'bg-violet-500/20 text-violet-300 ring-violet-400/35',
    },
    {
      step: 'PART 6',
      module: 'dashboard',
      title: 'Owner Profit & Daily Expense Book',
      subtitle: 'Executive P&L, 4 Big Numbers & Daily Ledger',
      whatYouEnter:
        'Daily warehouse/office rent, staff salaries, industrial electricity bills, and service technician travel/fuel expenses.',
      whatYouGet:
        'Gives the Boss 4 Big Numbers + exact monthly Net Profit (Sales minus Real Machine Cost minus Daily Expenses) automatically.',
      liveMetric: `${state.expenses.length} Ledger Entries`,
      icon: <LayoutDashboard className="h-5 w-5" />,
      accent: 'bg-amber-400/20 text-amber-300 ring-amber-400/35',
    },
  ];

  return (
    <div className="space-y-7">
      {/* Executive Welcome Hero */}
      <section className="overflow-hidden rounded-3xl border border-amber-400/25 dubai-hero text-white shadow-2xl">
        <div className="dubai-grid-overlay px-6 py-8 sm:px-8">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              {canGoBack && (
                <button
                  type="button"
                  onClick={goBack}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-extrabold text-white ring-1 ring-white/25 transition hover:bg-amber-400 hover:text-slate-950 hover:ring-amber-400"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to {backLabel}
                </button>
              )}
              <span className="rounded-full bg-amber-400/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-300 ring-1 ring-amber-400/35">
                PLATFORM OVERVIEW • COMPLETE BUSINESS BLUEPRINT
              </span>
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                Dubai • Pakistan Executive Machinery Suite
              </span>
            </div>
            <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Complete Guide: <span className="gold-gradient-text">How This Platform Works</span>
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
              An all-in-one digital operations command center built for heavy machinery importers —
              tracking every unit from <strong className="text-white">China, Germany, Turkey, or Japan</strong>{' '}
              through <strong className="text-white">Karachi Port clearance</strong>,{' '}
              <strong className="text-white">serialized QR warehouse stock</strong>,{' '}
              <strong className="text-white">WhatsApp rate sheets &amp; installments</strong>,{' '}
              <strong className="text-white">digital warranty commissioning</strong>, and{' '}
              <strong className="text-emerald-300">exact clean monthly net profit</strong> in PKR.
            </p>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-[#070b15]/75 p-4 ring-1 ring-white/10">
              <Lock className="h-5 w-5 text-amber-400" />
              <div className="mt-2 text-sm font-extrabold text-white">1. Cost Privacy Lock</div>
              <p className="mt-0.5 text-xs text-slate-300">
                Sales executives only view selling rates — strictly locked out from foreign buying
                prices and profit margins.
              </p>
            </div>
            <div className="rounded-2xl bg-[#070b15]/75 p-4 ring-1 ring-white/10">
              <Coins className="h-5 w-5 text-emerald-400" />
              <div className="mt-2 text-sm font-extrabold text-white">2. Auto Currency Math</div>
              <p className="mt-0.5 text-xs text-slate-300">
                Enter factory prices in USD ($), Yuan (¥), or Euro (€) — automatically converts into
                exact PKR &amp; Lakh/Crore.
              </p>
            </div>
            <div className="rounded-2xl bg-[#070b15]/75 p-4 ring-1 ring-white/10">
              <Smartphone className="h-5 w-5 text-sky-400" />
              <div className="mt-2 text-sm font-extrabold text-white">3. Phone &amp; Desktop Ready</div>
              <p className="mt-0.5 text-xs text-slate-300">
                Responsive touch-friendly controls designed for warehouse keepers, field technicians,
                and sales reps on Android phones.
              </p>
            </div>
            <div className="rounded-2xl bg-[#070b15]/75 p-4 ring-1 ring-white/10">
              <Cloud className="h-5 w-5 text-violet-400" />
              <div className="mt-2 text-sm font-extrabold text-white">4. Daily Cloud Auto-Backup</div>
              <p className="mt-0.5 text-xs text-slate-300">
                Firebase Cloud + Firestore Security Rules keep all bills, serial numbers, and buyer
                ledgers safe even if a device breaks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Easy Parts Map */}
      <section>
        <div className="mb-4">
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            6 Core Business Modules — What Goes In → What You Get Out
          </span>
          <h2 className="font-display text-2xl font-extrabold text-white">
            End-to-End Machinery Operations Map
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {lifecycleSteps.map((item) => {
            const allowed = activeProfile.allowedModules.includes(item.module);
            return (
              <div
                key={item.step}
                className="dubai-card flex flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-amber-400/45"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${item.accent}`}
                    >
                      {item.icon}
                    </div>
                    <span className="rounded-full bg-white/[0.06] px-3 py-1 text-[11px] font-extrabold text-amber-300 ring-1 ring-white/10">
                      {item.step}
                    </span>
                  </div>

                  <h3 className="font-display mt-3.5 text-base font-extrabold text-white">
                    {item.title}
                  </h3>
                  <div className="text-xs font-bold text-amber-300/90">{item.subtitle}</div>

                  <div className="mt-3.5 space-y-2.5 text-xs">
                    <div className="rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/10">
                      <div className="font-extrabold uppercase tracking-wide text-slate-400">
                        What You Enter (Input)
                      </div>
                      <p className="mt-1 leading-relaxed text-slate-200">{item.whatYouEnter}</p>
                    </div>
                    <div className="rounded-xl bg-emerald-500/10 p-3 ring-1 ring-emerald-400/25">
                      <div className="font-extrabold uppercase tracking-wide text-emerald-300">
                        How It Helps You (Output)
                      </div>
                      <p className="mt-1 leading-relaxed text-emerald-100">{item.whatYouGet}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="text-xs font-semibold text-slate-400">{item.liveMetric}</span>
                  {allowed ? (
                    <button
                      onClick={() => onNavigate(item.module)}
                      className="btn-gold inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-extrabold"
                    >
                      Open Screen
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/30">
                      <Lock className="h-3 w-3" /> Locked
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5 Team Roles Interactive Matrix */}
      <section className="dubai-card rounded-3xl p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
              5 Role-Based Team Logins &amp; Privacy Lock
            </span>
            <h2 className="font-display text-xl font-extrabold text-white">
              Who Uses This Software? (Test Any Role in 1 Click)
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
            <ShieldCheck className="h-4 w-4" />
            Active: {activeProfile.title} ({activeProfile.localTitle})
          </span>
        </div>

        <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-5">
          {ROLE_ORDER.map((rId) => {
            const p = ROLE_PROFILES[rId];
            const isCurrent = currentRole === rId;
            return (
              <div
                key={rId}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                  isCurrent
                    ? 'border-amber-400/60 bg-amber-400/10 ring-1 ring-amber-400/30'
                    : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30">
                      {ROLE_ICON[rId]}
                    </div>
                    {isCurrent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                        <CheckCircle2 className="h-3 w-3" /> Active
                      </span>
                    )}
                  </div>
                  <div className="mt-3 text-sm font-extrabold text-white">{p.title}</div>
                  <div className="text-[11px] font-semibold text-amber-300">
                    {p.localTitle} • {p.userName}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{p.description}</p>
                </div>

                <div className="mt-4 border-t border-white/10 pt-3">
                  <div className="mb-2.5 text-[11px] font-semibold text-amber-200/90">
                    {p.privacyNote}
                  </div>
                  <button
                    onClick={() => setCurrentRole(rId)}
                    disabled={isCurrent}
                    className={`w-full rounded-xl py-2 text-xs font-extrabold transition ${
                      isCurrent ? 'cursor-default bg-white/10 text-slate-400' : 'btn-gold'
                    }`}
                  >
                    {isCurrent ? 'Signed In' : `Switch to ${p.localTitle}`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
