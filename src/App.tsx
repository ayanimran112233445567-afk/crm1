import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Building2,
  CheckCircle2,
  Cloud,
  Compass,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Ship,
  TrendingUp,
  Users,
  Warehouse,
  Wrench,
  X,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { ROLE_ORDER, ROLE_PROFILES } from './data/roles';
import { ModuleId, UserRole } from './types';
import { PrivacyLockBanner } from './components/PrivacyLockBanner';
import { RoleLoginScreen } from './components/RoleLoginScreen';
import { FirebaseConfigModal } from './components/FirebaseConfigModal';
import { OwnerDashboardPage } from './pages/OwnerDashboardPage';
import { OverviewGuidePage } from './pages/OverviewGuidePage';
import { ForeignBuyingPage } from './pages/ForeignBuyingPage';
import { ShippingCostPage } from './pages/ShippingCostPage';
import { GodownPage } from './pages/GodownPage';
import { SalesCrmPage } from './pages/SalesCrmPage';
import { ServiceWarrantyPage } from './pages/ServiceWarrantyPage';
import { DailyExpensesPage } from './pages/DailyExpensesPage';

interface NavEntry {
  id: ModuleId;
  group: 'COMMAND & GUIDE' | 'IMPORT & WAREHOUSE' | 'SALES, SERVICE & LEDGER';
  label: string;
  subtitle: string;
  shortLabel: string;
  partLabel: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavEntry[] = [
  {
    id: 'dashboard',
    group: 'COMMAND & GUIDE',
    label: 'Owner Command',
    subtitle: '4 Big Numbers & Net Profit',
    shortLabel: 'Owner',
    partLabel: 'Part 6',
    icon: <LayoutDashboard className="h-[18px] w-[18px]" />,
  },
  {
    id: 'overview',
    group: 'COMMAND & GUIDE',
    label: 'Platform Guide',
    subtitle: 'Key Points & How It Works',
    shortLabel: 'Guide',
    partLabel: 'Overview',
    icon: <Compass className="h-[18px] w-[18px]" />,
  },
  {
    id: 'buying',
    group: 'IMPORT & WAREHOUSE',
    label: 'Foreign Buying',
    subtitle: 'Global Factories, POs & TT/LC',
    shortLabel: 'Buying',
    partLabel: 'Part 1',
    icon: <Globe className="h-[18px] w-[18px]" />,
  },
  {
    id: 'shipping',
    group: 'IMPORT & WAREHOUSE',
    label: 'Shipping & Real Cost',
    subtitle: 'Port Tracking & Landed Cost',
    shortLabel: 'Port',
    partLabel: 'Part 2',
    icon: <Ship className="h-[18px] w-[18px]" />,
  },
  {
    id: 'godown',
    group: 'IMPORT & WAREHOUSE',
    label: 'Warehouse & QR Stock',
    subtitle: 'Serial Stickers & Spare Parts',
    shortLabel: 'Stock',
    partLabel: 'Part 3',
    icon: <Warehouse className="h-[18px] w-[18px]" />,
  },
  {
    id: 'sales',
    group: 'SALES, SERVICE & LEDGER',
    label: 'Sales CRM & Quotes',
    subtitle: 'WhatsApp Quotes & Installments',
    shortLabel: 'Sales',
    partLabel: 'Part 4',
    icon: <TrendingUp className="h-[18px] w-[18px]" />,
  },
  {
    id: 'service',
    group: 'SALES, SERVICE & LEDGER',
    label: 'Setup & Warranty',
    subtitle: 'Sign-Off, Timers & Repairs',
    shortLabel: 'Service',
    partLabel: 'Part 5',
    icon: <Wrench className="h-[18px] w-[18px]" />,
  },
  {
    id: 'expenses',
    group: 'SALES, SERVICE & LEDGER',
    label: 'Daily Expense Book',
    subtitle: 'Rent, Salaries, Power & Travel',
    shortLabel: 'Ledger',
    partLabel: 'Part 6',
    icon: <BookOpen className="h-[18px] w-[18px]" />,
  },
];

const GROUPS: NavEntry['group'][] = [
  'COMMAND & GUIDE',
  'IMPORT & WAREHOUSE',
  'SALES, SERVICE & LEDGER',
];

const AppShell: React.FC = () => {
  const {
    currentRole,
    setCurrentRole,
    showRoleGate,
    setShowRoleGate,
    firebaseStatus,
    toastMessage,
    state,
  } = useApp();

  const profile = ROLE_PROFILES[currentRole];
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cloudModalOpen, setCloudModalOpen] = useState(false);

  useEffect(() => {
    if (!profile.allowedModules.includes(activeModule)) {
      setActiveModule(profile.allowedModules[0]);
    }
  }, [currentRole, profile.allowedModules, activeModule]);

  if (showRoleGate) {
    return <RoleLoginScreen />;
  }

  const visibleNav = NAV_ITEMS.filter((item) => profile.allowedModules.includes(item.id));
  const currentNav = NAV_ITEMS.find((i) => i.id === activeModule);

  const inTransitCount = state.shipments.filter((s) => !s.unloadedToGodown).length;
  const lowStockCount = state.spareParts.filter((p) => p.quantity <= p.minStockAlert).length;
  const openTicketsCount = state.repairTickets.filter((t) => t.status !== 'Resolved').length;

  const getBadge = (id: ModuleId): { text: string; style: string } | null => {
    if (id === 'shipping' && inTransitCount > 0) {
      return {
        text: `${inTransitCount} Port`,
        style: 'bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/30',
      };
    }
    if (id === 'godown' && lowStockCount > 0) {
      return {
        text: `${lowStockCount} Low`,
        style: 'bg-rose-500/25 text-rose-300 ring-1 ring-rose-400/30',
      };
    }
    if (id === 'service' && openTicketsCount > 0) {
      return {
        text: `${openTicketsCount} Open`,
        style: 'bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/30',
      };
    }
    return null;
  };

  const renderPage = () => {
    switch (activeModule) {
      case 'dashboard':
        return <OwnerDashboardPage onNavigate={setActiveModule} />;
      case 'overview':
        return <OverviewGuidePage onNavigate={setActiveModule} />;
      case 'buying':
        return <ForeignBuyingPage />;
      case 'shipping':
        return <ShippingCostPage />;
      case 'godown':
        return <GodownPage />;
      case 'sales':
        return <SalesCrmPage />;
      case 'service':
        return <ServiceWarrantyPage />;
      case 'expenses':
        return <DailyExpensesPage />;
      default:
        return <OverviewGuidePage onNavigate={setActiveModule} />;
    }
  };

  return (
    <div className="dubai-canvas flex min-h-screen text-slate-100">
      {/* Desktop Executive Sidebar — Fully Collapsible with Built-in Close Button */}
      {sidebarOpen && (
        <aside className="no-print sticky top-0 hidden h-screen w-[292px] shrink-0 flex-col justify-between border-r border-amber-400/15 bg-[#080d1a] text-slate-100 lg:flex">
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Brand Crest + Clear Close Sidebar Button */}
            <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-amber-500 to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/25">
                  <Building2 className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-display truncate text-sm font-extrabold tracking-wider text-white">
                    AL-REHMAN <span className="gold-gradient-text">OPS</span>
                  </div>
                  <div className="truncate text-[11px] font-semibold text-slate-400">
                    Dubai • Pakistan Machinery
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSidebarOpen(false)}
                title="Close Sidebar"
                aria-label="Close Sidebar"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-slate-300 transition hover:border-amber-400/50 hover:bg-amber-400/15 hover:text-amber-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Active User Card */}
            <div className="mx-3.5 mt-4 rounded-2xl border border-amber-400/20 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-amber-400/15 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 ring-1 ring-amber-400/30">
                  {profile.title}
                </span>
                <span className="text-[10px] font-bold text-slate-400">{profile.localTitle}</span>
              </div>
              <div className="mt-2 truncate text-sm font-extrabold text-white">
                {profile.userName}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                Karachi Port &amp; Lahore Live
              </div>
            </div>

            {/* Grouped Navigation */}
            <nav className="sidebar-scroll mt-4 flex-1 space-y-5 overflow-y-auto px-3 pb-4">
              {GROUPS.map((group) => {
                const items = visibleNav.filter((i) => i.group === group);
                if (items.length === 0) return null;
                return (
                  <div key={group}>
                    <div className="mb-2 px-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-300/60">
                      {group}
                    </div>
                    <div className="space-y-1.5">
                      {items.map((item) => {
                        const active = activeModule === item.id;
                        const badge = getBadge(item.id);
                        return (
                          <button
                            key={item.id}
                            onClick={() => setActiveModule(item.id)}
                            className={`group relative flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                              active
                                ? 'bg-gradient-to-r from-amber-400/20 via-amber-500/10 to-transparent text-white ring-1 ring-amber-400/40'
                                : 'text-slate-300 hover:bg-white/[0.05] hover:text-white'
                            }`}
                          >
                            {active && (
                              <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-amber-400 shadow-[0_0_10px_#f59e0b]" />
                            )}
                            <span className="flex min-w-0 items-center gap-3">
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                  active
                                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                                    : 'bg-white/[0.05] text-slate-300 group-hover:bg-white/10 group-hover:text-amber-300'
                                }`}
                              >
                                {item.icon}
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-[13px] font-bold leading-tight">
                                  {item.label}
                                </span>
                                <span
                                  className={`block truncate text-[10px] font-medium ${
                                    active ? 'text-amber-200/90' : 'text-slate-400'
                                  }`}
                                >
                                  {item.subtitle}
                                </span>
                              </span>
                            </span>

                            {badge ? (
                              <span
                                className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${badge.style}`}
                              >
                                {badge.text}
                              </span>
                            ) : (
                              <span
                                className={`ml-2 shrink-0 text-[10px] font-bold ${
                                  active ? 'text-amber-300' : 'text-slate-500'
                                }`}
                              >
                                {item.partLabel}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer */}
          <div className="space-y-2 border-t border-white/10 p-3">
            <button
              onClick={() => setCloudModalOpen(true)}
              className="flex w-full items-center justify-between rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-200 transition hover:bg-emerald-500/15"
            >
              <span className="flex items-center gap-2 font-bold">
                <Cloud className="h-4 w-4 text-emerald-400" />
                {firebaseStatus === 'connected' ? 'Firebase Live Sync' : 'Daily Cloud Backup'}
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </button>

            <button
              onClick={() => setShowRoleGate(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/[0.04] px-3 py-2 text-xs font-bold text-slate-300 ring-1 ring-white/10 transition hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5 text-amber-300" />
              <span>Switch Staff Login (5 Roles)</span>
            </button>
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Header */}
        <header className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#080d1a]/95 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            {/* Mobile Drawer Button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-2.5 py-2 text-xs font-bold text-amber-300 hover:bg-amber-400/20 lg:hidden"
              aria-label="Open Navigation Menu"
            >
              <Menu className="h-4 w-4" />
              <span>Menu</span>
            </button>

            {/* Desktop Prominent Open / Close Sidebar Button */}
            <button
              onClick={() => setSidebarOpen((o) => !o)}
              className="hidden items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-400/10 px-3 py-2 text-xs font-extrabold text-amber-300 transition hover:bg-amber-400 hover:text-slate-950 lg:inline-flex"
              title={sidebarOpen ? 'Close Sidebar' : 'Open Sidebar'}
            >
              {sidebarOpen ? (
                <>
                  <PanelLeftClose className="h-4 w-4" />
                  <span>Close Sidebar</span>
                </>
              ) : (
                <>
                  <PanelLeftOpen className="h-4 w-4" />
                  <span>Open Sidebar</span>
                </>
              )}
            </button>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-extrabold text-white sm:text-base">
                  {currentNav?.label ?? 'PakMach Ops'}
                </span>
                {currentNav && (
                  <span className="hidden rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-amber-300 ring-1 ring-amber-400/30 sm:inline-block">
                    {currentNav.partLabel}
                  </span>
                )}
              </div>
              <div className="hidden text-[11px] text-slate-400 md:block">
                {currentNav?.subtitle} • Al-Rehman Heavy Machinery Executive Suite
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {activeModule !== 'overview' && (
              <button
                onClick={() => setActiveModule('overview')}
                className="hidden items-center gap-1.5 rounded-xl bg-amber-400/15 px-3 py-2 text-xs font-extrabold text-amber-300 ring-1 ring-amber-400/35 transition hover:bg-amber-400/25 sm:inline-flex"
              >
                <Compass className="h-3.5 w-3.5" />
                Platform Guide
              </button>
            )}

            {/* Instant 5-Role Switcher */}
            <div className="flex items-center gap-2 rounded-xl border border-amber-400/30 bg-[#101729] px-3 py-1.5">
              <Users className="h-4 w-4 text-amber-400" />
              <select
                aria-label="Switch Active Team Role"
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value as UserRole)}
                className="cursor-pointer bg-[#101729] text-xs font-bold text-white focus:outline-hidden sm:text-sm"
              >
                {ROLE_ORDER.map((r) => (
                  <option key={r} value={r} className="bg-[#0b1120] text-white">
                    {ROLE_PROFILES[r].title} ({ROLE_PROFILES[r].localTitle})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setCloudModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/25"
              title={`Last backup: ${state.lastBackupAt}`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Cloud Safe</span>
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-10">
          <PrivacyLockBanner />
          {renderPage()}
        </main>

        {/* Mobile Bottom Tab Bar */}
        <nav className="no-print fixed inset-x-0 bottom-0 z-20 flex items-center justify-around border-t border-white/10 bg-[#080d1a]/95 px-2 py-2 shadow-2xl backdrop-blur-md lg:hidden">
          {visibleNav.slice(0, 5).map((item) => {
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveModule(item.id)}
                className={`flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                  active ? 'bg-amber-400 text-slate-950 shadow-xs' : 'text-slate-400'
                }`}
              >
                {item.icon}
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Mobile Slide-Over Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-80 flex-col justify-between border-r border-amber-400/20 bg-[#080d1a] p-4 text-white shadow-2xl">
            <div className="overflow-y-auto">
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-extrabold">AL-REHMAN OPS</div>
                    <div className="text-[11px] text-amber-300">Dubai • Pakistan Machinery</div>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close Sidebar"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white hover:bg-amber-400 hover:text-slate-950"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4">
                {GROUPS.map((group) => {
                  const items = visibleNav.filter((i) => i.group === group);
                  if (items.length === 0) return null;
                  return (
                    <div key={group}>
                      <div className="mb-1.5 px-2 text-[10px] font-extrabold uppercase tracking-wider text-amber-300/60">
                        {group}
                      </div>
                      <div className="space-y-1">
                        {items.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => {
                              setActiveModule(item.id);
                              setMobileMenuOpen(false);
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-bold ${
                              activeModule === item.id
                                ? 'bg-amber-400/20 text-white ring-1 ring-amber-400/40'
                                : 'text-slate-300 hover:bg-white/5'
                            }`}
                          >
                            <span className="flex items-center gap-3">
                              {item.icon}
                              <span>
                                <span className="block leading-tight">{item.label}</span>
                                <span className="block text-[10px] font-medium text-slate-400">
                                  {item.subtitle}
                                </span>
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setShowRoleGate(true);
              }}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400/15 py-3 text-xs font-extrabold text-amber-300 ring-1 ring-amber-400/30"
            >
              <LogOut className="h-4 w-4" />
              Switch Role / Login Screen
            </button>
          </div>
        </div>
      )}

      <FirebaseConfigModal open={cloudModalOpen} onClose={() => setCloudModalOpen(false)} />

      {toastMessage && (
        <div className="no-print fixed bottom-20 right-4 z-50 flex items-center gap-2.5 rounded-2xl border border-amber-400/30 bg-[#0d1424] px-4 py-3 text-sm font-bold text-white shadow-2xl lg:bottom-6">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
