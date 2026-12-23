import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  CheckCircle2,
  Cloud,
  Compass,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldCheck,
  Ship,
  Sun,
  TrendingUp,
  UserCheck,
  Warehouse,
  Wrench,
  X,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { NavBackProvider } from './context/NavContext';
import { ROLE_PROFILES } from './data/roles';
import { ModuleId } from './types';
import { PrivacyLockBanner } from './components/PrivacyLockBanner';
import { RoleLoginScreen } from './components/RoleLoginScreen';
import { NotFoundPage } from './components/NotFoundPage';
import { FirebaseConfigModal } from './components/FirebaseConfigModal';
import { CompanySettingsModal } from './components/CompanySettingsModal';
import { MarketTickerBar } from './components/MarketTickerBar';

// Route-level code splitting for faster initial load and Lighthouse performance
const OwnerDashboardPage = lazy(() =>
  import('./pages/OwnerDashboardPage').then((m) => ({ default: m.OwnerDashboardPage }))
);
const OverviewGuidePage = lazy(() =>
  import('./pages/OverviewGuidePage').then((m) => ({ default: m.OverviewGuidePage }))
);
const ForeignBuyingPage = lazy(() =>
  import('./pages/ForeignBuyingPage').then((m) => ({ default: m.ForeignBuyingPage }))
);
const ShippingCostPage = lazy(() =>
  import('./pages/ShippingCostPage').then((m) => ({ default: m.ShippingCostPage }))
);
const GodownPage = lazy(() =>
  import('./pages/GodownPage').then((m) => ({ default: m.GodownPage }))
);
const SalesCrmPage = lazy(() =>
  import('./pages/SalesCrmPage').then((m) => ({ default: m.SalesCrmPage }))
);
const ServiceWarrantyPage = lazy(() =>
  import('./pages/ServiceWarrantyPage').then((m) => ({ default: m.ServiceWarrantyPage }))
);
const DailyExpensesPage = lazy(() =>
  import('./pages/DailyExpensesPage').then((m) => ({ default: m.DailyExpensesPage }))
);

const MODULE_PATH_MAP: Record<ModuleId, string> = {
  dashboard: '/dashboard',
  overview: '/guide',
  buying: '/buying',
  shipping: '/shipping',
  godown: '/godown',
  sales: '/sales',
  service: '/service',
  expenses: '/expenses',
};

function resolvePathname(rawPath: string): { kind: 'home' | 'login' | 'module' | 'notfound'; module?: ModuleId } {
  const clean = rawPath.replace(/\/+$/, '') || '/';
  if (clean === '/') return { kind: 'home' };
  if (clean === '/login') return { kind: 'login' };
  if (clean === '/dashboard') return { kind: 'module', module: 'dashboard' };
  if (clean === '/guide' || clean === '/overview') return { kind: 'module', module: 'overview' };
  if (clean === '/buying') return { kind: 'module', module: 'buying' };
  if (clean === '/shipping') return { kind: 'module', module: 'shipping' };
  if (clean === '/godown' || clean === '/warehouse') return { kind: 'module', module: 'godown' };
  if (clean === '/sales') return { kind: 'module', module: 'sales' };
  if (clean === '/service') return { kind: 'module', module: 'service' };
  if (clean === '/expenses') return { kind: 'module', module: 'expenses' };
  return { kind: 'notfound' };
}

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
    subtitle: '4 Big Numbers & Next Actions',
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
    label: 'Shipping & Port',
    subtitle: 'Port Tracking & Landed Cost',
    shortLabel: 'Port',
    partLabel: 'Part 2',
    icon: <Ship className="h-[18px] w-[18px]" />,
  },
  {
    id: 'godown',
    group: 'IMPORT & WAREHOUSE',
    label: 'Warehouse & QR',
    subtitle: 'Serial Stickers & Spare Parts',
    shortLabel: 'Stock',
    partLabel: 'Part 3',
    icon: <Warehouse className="h-[18px] w-[18px]" />,
  },
  {
    id: 'sales',
    group: 'SALES, SERVICE & LEDGER',
    label: 'Sales & Quotes',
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
    label: 'Expense Ledger',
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
    session,
    isAuthenticated,
    currentRole,
    signOutStaff,
    firebaseStatus,
    toastMessage,
    notify,
    state,
    theme,
    toggleTheme,
  } = useApp();

  const profile = ROLE_PROFILES[currentRole];
  const homeModule = profile.allowedModules[0];

  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [activeModule, setActiveModule] = useState<ModuleId>(() => {
    const resolved = resolvePathname(window.location.pathname || '/');
    return resolved.kind === 'module' && resolved.module ? resolved.module : homeModule;
  });
  const [navHistory, setNavHistory] = useState<ModuleId[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cloudModalOpen, setCloudModalOpen] = useState(false);
  const [brandingModalOpen, setBrandingModalOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  const resolvedRoute = resolvePathname(currentPath);

  const pushPath = useCallback((path: string, replace = false) => {
    if (window.location.pathname !== path) {
      if (replace) {
        window.history.replaceState({}, '', path);
      } else {
        window.history.pushState({}, '', path);
      }
    }
    setCurrentPath(path);
  }, []);

  const navigateTo = useCallback(
    (target: ModuleId) => {
      if (!profile.allowedModules.includes(target)) {
        notify(`Access restricted for ${profile.title} — redirected to authorized workspace.`);
        setActiveModule(homeModule);
        pushPath(MODULE_PATH_MAP[homeModule], true);
        return;
      }
      if (target !== activeModule) {
        setNavHistory((prev) => [...prev.slice(-14), activeModule]);
        setActiveModule(target);
      }
      pushPath(MODULE_PATH_MAP[target]);
    },
    [activeModule, homeModule, notify, profile.allowedModules, profile.title, pushPath]
  );

  // Sync browser Back/Forward navigation
  useEffect(() => {
    const onPopState = () => {
      const nextPath = window.location.pathname || '/';
      setCurrentPath(nextPath);
      const parsed = resolvePathname(nextPath);
      if (parsed.kind === 'module' && parsed.module) {
        setActiveModule(parsed.module);
      } else if (parsed.kind === 'home') {
        setActiveModule(homeModule);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [homeModule]);

  // Route Guard: redirect unauthenticated users to /login & lower roles away from restricted routes
  useEffect(() => {
    if (resolvedRoute.kind === 'notfound') return;

    if (!isAuthenticated) {
      if (currentPath !== '/login') {
        pushPath('/login', true);
      }
      return;
    }

    if (resolvedRoute.kind === 'login' || resolvedRoute.kind === 'home') {
      setActiveModule(homeModule);
      pushPath(MODULE_PATH_MAP[homeModule], true);
      return;
    }

    if (resolvedRoute.kind === 'module' && resolvedRoute.module) {
      if (!profile.allowedModules.includes(resolvedRoute.module)) {
        setNavHistory([]);
        setActiveModule(homeModule);
        pushPath(MODULE_PATH_MAP[homeModule], true);
        notify(`Access denied for ${profile.title} — redirected to authorized workspace.`);
      } else if (activeModule !== resolvedRoute.module) {
        setActiveModule(resolvedRoute.module);
      }
    }
  }, [
    isAuthenticated,
    currentPath,
    resolvedRoute.kind,
    resolvedRoute.module,
    profile.allowedModules,
    profile.title,
    homeModule,
    activeModule,
    pushPath,
    notify,
  ]);

  const canGoBack = navHistory.length > 0 || activeModule !== homeModule;
  const previousModuleId =
    navHistory.length > 0 ? navHistory[navHistory.length - 1] : homeModule;
  const backLabel = NAV_ITEMS.find((i) => i.id === previousModuleId)?.label ?? 'Dashboard';

  const goBack = () => {
    if (navHistory.length > 0) {
      const prev = navHistory[navHistory.length - 1];
      setNavHistory((h) => h.slice(0, -1));
      if (profile.allowedModules.includes(prev)) {
        setActiveModule(prev);
        pushPath(MODULE_PATH_MAP[prev]);
        return;
      }
    }
    setActiveModule(homeModule);
    pushPath(MODULE_PATH_MAP[homeModule]);
  };

  // Ctrl+K Global Command Search shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const visibleNav = NAV_ITEMS.filter((item) => profile.allowedModules.includes(item.id));
  const currentNav = NAV_ITEMS.find((i) => i.id === activeModule);

  const inTransitCount = state.shipments.filter((s) => !s.unloadedToGodown).length;
  const lowStockCount = state.spareParts.filter((p) => p.quantity <= p.minStockAlert).length;
  const openTicketsCount = state.repairTickets.filter((t) => t.status !== 'Resolved').length;
  const overdueInstallments = state.deals.reduce(
    (sum, d) => sum + d.installments.filter((i) => i.status === 'Overdue').length,
    0
  );

  // Live Notification Center items filtered by role access
  const notifications = useMemo(() => {
    const list: Array<{
      id: string;
      title: string;
      detail: string;
      module: ModuleId;
      severity: 'rose' | 'amber' | 'sky';
    }> = [];

    if (overdueInstallments > 0 && profile.allowedModules.includes('sales')) {
      list.push({
        id: 'n-overdue',
        title: `${overdueInstallments} Overdue Customer Payment`,
        detail: 'Send 1-click WhatsApp reminder or record payment in Sales CRM.',
        module: 'sales',
        severity: 'rose',
      });
    }
    if (lowStockCount > 0 && profile.allowedModules.includes('godown')) {
      list.push({
        id: 'n-lowstock',
        title: `${lowStockCount} Spare Parts Below Reorder Level`,
        detail: 'Restock copper nozzles, laser lenses & compressor filters.',
        module: 'godown',
        severity: 'rose',
      });
    }
    if (inTransitCount > 0 && profile.allowedModules.includes('shipping')) {
      list.push({
        id: 'n-port',
        title: `${inTransitCount} Containers Clearing / At Sea`,
        detail: 'Advance port clearance stage or unload cleared machines to warehouse.',
        module: 'shipping',
        severity: 'amber',
      });
    }
    if (openTicketsCount > 0 && profile.allowedModules.includes('service')) {
      list.push({
        id: 'n-service',
        title: `${openTicketsCount} Open Service & Repair Tickets`,
        detail: 'Assign technicians and resolve warranty / paid breakdown calls.',
        module: 'service',
        severity: 'sky',
      });
    }
    return list;
  }, [overdueInstallments, lowStockCount, inTransitCount, openTicketsCount, profile.allowedModules]);

  // Global Quick Search Results (strictly role-scoped so Privacy Lock is respected!)
  const searchResults = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ title: string; subtitle: string; badge: string; module: ModuleId }> = [];

    if (profile.allowedModules.includes('godown')) {
      state.machines
        .filter(
          (m) =>
            m.serialNumber.toLowerCase().includes(q) ||
            m.modelName.toLowerCase().includes(q) ||
            m.containerNo.toLowerCase().includes(q)
        )
        .slice(0, 4)
        .forEach((m) =>
          results.push({
            title: `${m.serialNumber} — ${m.modelName}`,
            subtitle: `${m.status} • ${m.godownLocation}`,
            badge: 'Machine QR',
            module: 'godown',
          })
        );
    }

    if (profile.allowedModules.includes('sales')) {
      state.deals
        .filter(
          (d) =>
            d.companyName.toLowerCase().includes(q) ||
            d.customerName.toLowerCase().includes(q) ||
            d.city.toLowerCase().includes(q)
        )
        .slice(0, 4)
        .forEach((d) =>
          results.push({
            title: `${d.companyName} (${d.customerName})`,
            subtitle: `${d.stage} • ${d.machineModel}`,
            badge: 'Buyer Deal',
            module: 'sales',
          })
        );
    }

    if (profile.allowedModules.includes('shipping')) {
      state.shipments
        .filter(
          (s) =>
            s.containerNo.toLowerCase().includes(q) ||
            s.vesselName.toLowerCase().includes(q) ||
            s.machineModel.toLowerCase().includes(q)
        )
        .slice(0, 3)
        .forEach((s) =>
          results.push({
            title: `${s.containerNo} — ${s.machineModel}`,
            subtitle: `${s.stage} • ${s.portName}`,
            badge: 'Container',
            module: 'shipping',
          })
        );
    }

    if (profile.allowedModules.includes('buying')) {
      state.suppliers
        .filter(
          (s) =>
            s.companyName.toLowerCase().includes(q) || s.country.toLowerCase().includes(q)
        )
        .slice(0, 3)
        .forEach((s) =>
          results.push({
            title: s.companyName,
            subtitle: `${s.country} — ${s.city}`,
            badge: 'Supplier',
            module: 'buying',
          })
        );
    }

    return results;
  }, [searchTerm, state, profile.allowedModules]);

  if (resolvedRoute.kind === 'notfound') {
    return (
      <NotFoundPage
        pathname={currentPath}
        onGoBack={() => window.history.back()}
        onGoHome={() => {
          if (isAuthenticated) {
            setActiveModule(homeModule);
            pushPath(MODULE_PATH_MAP[homeModule]);
          } else {
            pushPath('/login');
          }
        }}
      />
    );
  }

  if (!isAuthenticated) {
    return <RoleLoginScreen />;
  }

  const getBadge = (id: ModuleId): { text: string; style: string } | null => {
    if (id === 'shipping' && inTransitCount > 0) {
      return {
        text: `${inTransitCount} Port`,
        style: 'bg-amber-400/20 text-amber-400 ring-1 ring-amber-400/35',
      };
    }
    if (id === 'godown' && lowStockCount > 0) {
      return {
        text: `${lowStockCount} Low`,
        style: 'bg-rose-500/20 text-rose-400 ring-1 ring-rose-400/35',
      };
    }
    if (id === 'service' && openTicketsCount > 0) {
      return {
        text: `${openTicketsCount} Open`,
        style: 'bg-sky-500/20 text-sky-400 ring-1 ring-sky-400/35',
      };
    }
    return null;
  };

  const renderPage = () => {
    switch (activeModule) {
      case 'dashboard':
        return <OwnerDashboardPage onNavigate={navigateTo} />;
      case 'overview':
        return <OverviewGuidePage onNavigate={navigateTo} />;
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
        return <OverviewGuidePage onNavigate={navigateTo} />;
    }
  };

  return (
    <div className="dubai-canvas flex min-h-screen">
      {/* Desktop Executive Sidebar */}
      {sidebarOpen && (
        <aside className="light-sidebar no-print sticky top-0 hidden h-screen w-[292px] shrink-0 flex-col justify-between border-r border-amber-400/15 bg-[#080d1a] text-slate-100 lg:flex">
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Brand Crest + Clear Close Sidebar Button */}
            <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-amber-500 to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/25">
                  <Building2 className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-display truncate text-sm font-extrabold tracking-wider text-white">
                    {state.company.shortBrand} <span className="gold-gradient-text">OPS</span>
                  </div>
                  <div className="truncate text-[11px] font-semibold text-slate-400">
                    {state.company.hubSubtitle}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSidebarOpen(false)}
                title="Close Sidebar"
                aria-label="Close Sidebar"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-slate-300 transition hover:border-amber-400/50 hover:bg-amber-400/20 hover:text-amber-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Active User Card */}
            <div className="mx-3.5 mt-4 rounded-2xl border border-amber-400/25 bg-white/[0.04] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-amber-400/20 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-500 ring-1 ring-amber-400/35">
                  {profile.title}
                </span>
                <span className="text-[10px] font-bold text-slate-400">{profile.localTitle}</span>
              </div>
              <div className="mt-2 truncate text-sm font-extrabold text-white">
                {profile.userName}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-500">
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
                    <div className="mb-2 px-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-amber-500/80">
                      {group}
                    </div>
                    <div className="space-y-1.5">
                      {items.map((item) => {
                        const active = activeModule === item.id;
                        const badge = getBadge(item.id);
                        return (
                          <button
                            key={item.id}
                            onClick={() => navigateTo(item.id)}
                            className={`group relative flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                              active
                                ? 'bg-amber-400/20 text-white ring-1 ring-amber-400/45'
                                : 'text-slate-300 hover:bg-white/[0.05]'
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
                                    : 'bg-white/[0.05] text-slate-400 group-hover:text-amber-400'
                                }`}
                              >
                                {item.icon}
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-[13px] font-bold leading-tight">
                                  {item.label}
                                </span>
                                <span className="block truncate text-[10px] font-medium text-slate-400">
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
                              <span className="ml-2 shrink-0 text-[10px] font-bold text-slate-400">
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
            {currentRole === 'owner' && (
              <button
                onClick={() => setBrandingModalOpen(true)}
                className="flex w-full items-center justify-between rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-2 text-xs font-bold text-amber-400 transition hover:bg-amber-400/20"
              >
                <span className="flex items-center gap-2">
                  <Settings className="h-3.5 w-3.5" />
                  Company Branding
                </span>
                <span className="text-[10px] uppercase">White-Label</span>
              </button>
            )}
            <button
              onClick={() => setCloudModalOpen(true)}
              className="flex w-full items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs font-bold text-emerald-500 transition hover:bg-emerald-500/20"
            >
              <span className="flex items-center gap-2">
                <Cloud className="h-4 w-4" />
                {firebaseStatus === 'connected' ? 'Firebase Live Sync' : 'Daily Cloud Backup'}
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </button>

            <button
              onClick={signOutStaff}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300 transition hover:bg-rose-500 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out &amp; Lock Session</span>
            </button>
          </div>
        </aside>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <MarketTickerBar />
        {/* Top Utility Header */}
        <header className="light-topbar no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#080d1a]/95 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2.5">
            {/* Mobile Drawer Button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-400/15 px-2.5 py-2 text-xs font-extrabold text-amber-400 hover:bg-amber-400/25 lg:hidden"
              aria-label="Open Navigation Menu"
            >
              <Menu className="h-4 w-4" />
              <span>Menu</span>
            </button>

            {/* Desktop Open/Close Sidebar Button */}
            <button
              onClick={() => setSidebarOpen((o) => !o)}
              className="hidden items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-400/15 px-3 py-2 text-xs font-extrabold text-amber-500 transition hover:bg-amber-400 hover:text-slate-950 lg:inline-flex"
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

            {/* Universal Back Button — Replaces Dashboard Breadcrumb */}
            {canGoBack && (
              <button
                onClick={goBack}
                title={`Back to ${backLabel}`}
                className="back-nav-btn inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-400/15 px-3.5 py-2 text-xs font-extrabold text-amber-300 shadow-sm transition hover:bg-amber-400 hover:text-slate-950"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
            )}

            {/* Active Screen Title */}
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-extrabold text-white sm:text-base">
                  {currentNav?.label ?? 'PakMach Ops'}
                </span>
                {currentNav && (
                  <span className="hidden rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-amber-500 ring-1 ring-amber-400/35 sm:inline-block">
                    {currentNav.partLabel}
                  </span>
                )}
              </div>
              <div className="hidden text-[11px] text-slate-400 xl:block">
                {currentNav?.subtitle} • {state.company.name}
              </div>
            </div>
          </div>

          {/* Right Action Controls: Global Search, Theme Toggle, Alerts Bell, Role Switcher, Cloud */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Global Quick Search Trigger (Ctrl+K) */}
            <button
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-slate-400 transition hover:border-amber-400/45 hover:text-amber-400"
              title="Quick Search (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Search machines, buyers...</span>
              <kbd className="hidden rounded bg-white/10 px-1.5 py-0.5 font-mono-code text-[10px] xl:inline">
                Ctrl+K
              </kbd>
            </button>

            {/* Dark / Light Mode Toggle */}
            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs font-extrabold text-amber-500 transition hover:bg-amber-400 hover:text-slate-950"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            {/* Live Notification Center Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((v) => !v)}
                className="relative inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] p-2 text-slate-300 transition hover:border-amber-400/45 hover:text-amber-400"
                title="Action Alerts & Notifications"
                aria-label="Open Action Notifications"
              >
                <Bell className="h-4 w-4" />
                {notifications.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-extrabold text-white">
                    {notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="dubai-card absolute right-0 mt-2 w-80 rounded-2xl p-4 shadow-2xl">
                  <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
                    <span className="font-display text-xs font-extrabold uppercase tracking-wider text-amber-400">
                      Live Action Alerts ({notifications.length})
                    </span>
                    <button
                      onClick={() => setNotifOpen(false)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {notifications.length === 0 ? (
                      <div className="py-4 text-center text-xs text-slate-400">
                        All clear — no pending action alerts.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            navigateTo(n.module);
                            setNotifOpen(false);
                          }}
                          className="flex w-full items-start justify-between gap-2 rounded-xl bg-white/[0.04] p-3 text-left ring-1 ring-white/10 transition hover:bg-amber-400/10"
                        >
                          <div className="flex items-start gap-2.5">
                            <AlertTriangle
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                n.severity === 'rose'
                                  ? 'text-rose-400'
                                  : n.severity === 'amber'
                                  ? 'text-amber-400'
                                  : 'text-sky-400'
                              }`}
                            />
                            <div>
                              <div className="text-xs font-extrabold text-white">{n.title}</div>
                              <div className="mt-0.5 text-[11px] text-slate-400">{n.detail}</div>
                            </div>
                          </div>
                          <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Authenticated Staff Identity Badge (No open role-switching dropdown) */}
            <div className="staff-pill flex items-center gap-2 rounded-xl border border-amber-400/30 bg-[#101729] px-3 py-1.5">
              <UserCheck className="h-4 w-4 text-amber-500" />
              <div className="leading-tight">
                <div className="text-xs font-extrabold text-white">
                  {profile.title}
                </div>
                <div className="hidden text-[10px] font-medium text-slate-400 xl:block">
                  {session?.displayName ?? profile.userName}
                </div>
              </div>
            </div>

            <button
              onClick={signOutStaff}
              title="Sign Out & Lock Session"
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-2.5 py-2 text-xs font-bold text-rose-300 transition hover:bg-rose-500 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>

            <button
              onClick={() => setCloudModalOpen(true)}
              className="hidden items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-500 transition hover:bg-emerald-500/25 xl:inline-flex"
              title={`Last backup: ${state.lastBackupAt}`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Cloud</span>
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-4 pb-24 sm:px-6 lg:px-7 lg:pb-10">
          <PrivacyLockBanner />
          <NavBackProvider value={{ canGoBack, backLabel, goBack }}>
            <Suspense
              fallback={
                <div className="dubai-card flex min-h-[260px] items-center justify-center rounded-2xl p-8 text-xs font-bold text-amber-300">
                  Loading workspace module...
                </div>
              }
            >
              {renderPage()}
            </Suspense>
          </NavBackProvider>
        </main>

        {/* Mobile Bottom Tab Bar */}
        <nav className="light-topbar no-print fixed inset-x-0 bottom-0 z-20 flex items-center justify-around border-t border-white/10 bg-[#080d1a]/95 px-2 py-2 shadow-2xl backdrop-blur-md lg:hidden">
          {visibleNav.slice(0, 5).map((item) => {
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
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
          <div className="light-sidebar relative z-10 flex w-80 flex-col justify-between border-r border-amber-400/20 bg-[#080d1a] p-4 text-white shadow-2xl">
            <div className="overflow-y-auto">
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-extrabold">AL-REHMAN OPS</div>
                    <div className="text-[11px] text-amber-500">Dubai • Pakistan Machinery</div>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close Sidebar"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/10 hover:bg-amber-400 hover:text-slate-950"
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
                      <div className="mb-1.5 px-2 text-[10px] font-extrabold uppercase tracking-wider text-amber-500/80">
                        {group}
                      </div>
                      <div className="space-y-1">
                        {items.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => {
                              navigateTo(item.id);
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
                signOutStaff();
              }}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500/15 py-3 text-xs font-extrabold text-rose-300 ring-1 ring-rose-400/30"
            >
              <LogOut className="h-4 w-4" />
              Sign Out &amp; Lock Session
            </button>
          </div>
        </div>
      )}

      {/* Global Command Search Modal (Ctrl+K) */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 p-4 pt-20 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="dubai-card w-full max-w-xl overflow-hidden rounded-2xl shadow-2xl">
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <Search className="h-5 w-5 text-amber-400" />
              <input
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by Serial QR (PKM-2026...), Buyer, Container, or Factory..."
                className="w-full bg-transparent text-sm font-medium outline-hidden"
              />
              <button
                onClick={() => setSearchOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-3">
              {!searchTerm.trim() ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  Type a machine serial (e.g. <strong className="text-amber-400">PKM-2026</strong>),
                  customer (<strong className="text-amber-400">Chenab</strong>), container (
                  <strong className="text-amber-400">CMAU</strong>), or factory (
                  <strong className="text-amber-400">Bodor</strong>).
                </div>
              ) : searchResults.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  No matching records found for your role access level.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {searchResults.map((res, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        navigateTo(res.module);
                        setSearchOpen(false);
                        setSearchTerm('');
                      }}
                      className="flex w-full items-center justify-between rounded-xl bg-white/[0.04] px-3.5 py-2.5 text-left ring-1 ring-white/10 transition hover:bg-amber-400/15"
                    >
                      <div>
                        <div className="text-sm font-bold text-white">{res.title}</div>
                        <div className="text-xs text-slate-400">{res.subtitle}</div>
                      </div>
                      <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-400">
                        {res.badge} →
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <FirebaseConfigModal open={cloudModalOpen} onClose={() => setCloudModalOpen(false)} />
      <CompanySettingsModal
        open={brandingModalOpen}
        onClose={() => setBrandingModalOpen(false)}
      />

      {toastMessage && (
        <div className="no-print fixed bottom-20 right-4 z-50 flex items-center gap-2.5 rounded-2xl border border-amber-400/35 bg-[#0d1424] px-4 py-3 text-sm font-bold text-white shadow-2xl lg:bottom-6">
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
