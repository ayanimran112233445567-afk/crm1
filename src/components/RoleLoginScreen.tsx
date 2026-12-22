import React, { useEffect } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Cloud,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
  ArrowRight,
  Wrench,
  Ship,
  Warehouse,
  TrendingUp,
  Crown,
} from 'lucide-react';
import { ROLE_ORDER, ROLE_PROFILES } from '../data/roles';
import { UserRole } from '../types';
import { useApp } from '../context/AppContext';

interface Props {
  returnPageLabel: string;
}

const ROLE_ICONS: Record<UserRole, React.ReactNode> = {
  owner: <Crown className="h-5 w-5" />,
  importer: <Ship className="h-5 w-5" />,
  godown: <Warehouse className="h-5 w-5" />,
  sales: <TrendingUp className="h-5 w-5" />,
  technician: <Wrench className="h-5 w-5" />,
};

export const RoleLoginScreen: React.FC<Props> = ({ returnPageLabel }) => {
  const { currentRole, setCurrentRole, setShowRoleGate, firebaseStatus, theme, toggleTheme } =
    useApp();
  const activeProfile = ROLE_PROFILES[currentRole];

  // Allow pressing Escape to go straight back to the page the user came from
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowRoleGate(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setShowRoleGate]);

  const handleEnterAs = (role: UserRole) => {
    if (role !== currentRole) {
      setCurrentRole(role);
    }
    setShowRoleGate(false);
  };

  return (
    <div className="dubai-canvas min-h-screen px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Top Action Bar with Unmistakable Back Button */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setShowRoleGate(false)}
            className="btn-gold inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {returnPageLabel}
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={toggleTheme}
              className="dubai-card inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition hover:border-amber-400/50"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-slate-700" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>

            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold text-emerald-400">
              <Cloud className="h-3.5 w-3.5" />
              {firebaseStatus === 'connected'
                ? 'Firebase Cloud Connected'
                : 'Executive Prototype (Firebase Ready)'}
            </div>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-amber-500 to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/30">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight">
                AL-REHMAN <span className="gold-gradient-text">GLOBAL OPS</span>
              </h1>
              <p className="text-sm text-slate-400">
                Currently signed in as <strong>{activeProfile.title}</strong> ({activeProfile.userName}) — click{' '}
                <strong>Back to {returnPageLabel}</strong> or switch roles below.
              </p>
            </div>
          </div>
        </div>

        <div className="mb-6 rounded-3xl dubai-card-gold p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-extrabold text-white">
                Switch Staff Login — 5 Team Roles With Strict Privacy Lock
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Every team member gets access tailored strictly to their job.{' '}
                <strong className="text-amber-300">Boss / Owner</strong> sees full financials,
                while <strong className="text-sky-300">Sales Executives</strong> are strictly locked
                out from viewing original import prices and profit margins.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
              <ShieldCheck className="h-4 w-4" />
              Press ESC or Back to Return
            </span>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ROLE_ORDER.map((roleId) => {
            const p = ROLE_PROFILES[roleId];
            const isActive = roleId === currentRole;
            return (
              <button
                key={roleId}
                onClick={() => handleEnterAs(roleId)}
                className={`group dubai-card flex flex-col justify-between rounded-2xl p-5 text-left transition hover:-translate-y-0.5 hover:border-amber-400/60 ${
                  isActive ? 'ring-2 ring-amber-400/70' : ''
                }`}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400 ring-1 ring-amber-400/30">
                      {ROLE_ICONS[roleId]}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {isActive && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                          <CheckCircle2 className="h-3 w-3" /> Active
                        </span>
                      )}
                      <span className="rounded-full bg-white/[0.06] px-3 py-1 text-xs font-bold text-slate-300 ring-1 ring-white/10">
                        {p.localTitle}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-display text-lg font-extrabold text-white group-hover:text-amber-300">
                    {p.title}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-slate-400">
                    <UserCheck className="h-3.5 w-3.5" />
                    {p.userName} ({p.email})
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-slate-300">{p.description}</p>
                </div>

                <div className="mt-5 space-y-3 border-t border-white/10 pt-3">
                  <div className="flex items-start gap-2 text-xs text-amber-300">
                    <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{p.privacyNote}</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-amber-400 transition group-hover:translate-x-1">
                    {isActive ? `Continue as ${p.title}` : `Switch Login to ${p.title}`}
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
