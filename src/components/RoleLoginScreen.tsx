import React from 'react';
import {
  Building2,
  Cloud,
  Lock,
  ShieldCheck,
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

const ROLE_ICONS: Record<UserRole, React.ReactNode> = {
  owner: <Crown className="h-5 w-5" />,
  importer: <Ship className="h-5 w-5" />,
  godown: <Warehouse className="h-5 w-5" />,
  sales: <TrendingUp className="h-5 w-5" />,
  technician: <Wrench className="h-5 w-5" />,
};

export const RoleLoginScreen: React.FC = () => {
  const { setCurrentRole, setShowRoleGate, firebaseStatus } = useApp();

  const handleEnterAs = (role: UserRole) => {
    setCurrentRole(role);
    setShowRoleGate(false);
  };

  return (
    <div className="dubai-canvas min-h-screen px-4 py-10 text-slate-100 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-amber-500 to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/30">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">
                AL-REHMAN <span className="gold-gradient-text">GLOBAL OPS</span>
              </h1>
              <p className="text-sm text-slate-400">
                Dubai • Pakistan Heavy Machinery Import, Landed Cost, Godown &amp; Sales Suite
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-4 py-1.5 text-xs font-bold text-emerald-300">
            <Cloud className="h-3.5 w-3.5" />
            {firebaseStatus === 'connected'
              ? 'Firebase Cloud Connected'
              : 'Executive Interactive Prototype (Firebase Ready)'}
          </div>
        </div>

        <div className="mb-6 rounded-3xl dubai-card-gold p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-extrabold text-white">
                Select Staff Login — 5 Team Roles With Strict Privacy Lock
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Every team member gets access tailored strictly to their role.{' '}
                <strong className="text-amber-300">Boss / Owner</strong> has full visibility across
                all financials, while <strong className="text-sky-300">Sales Executives</strong> are
                strictly locked out from viewing original import prices and profit margins.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
              <ShieldCheck className="h-4 w-4" />
              Role-Based Access Active
            </span>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ROLE_ORDER.map((roleId) => {
            const p = ROLE_PROFILES[roleId];
            return (
              <button
                key={roleId}
                onClick={() => handleEnterAs(roleId)}
                className="group dubai-card flex flex-col justify-between rounded-2xl p-5 text-left transition hover:-translate-y-0.5 hover:border-amber-400/50"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30">
                      {ROLE_ICONS[roleId]}
                    </div>
                    <span className="rounded-full bg-white/[0.06] px-3 py-1 text-xs font-bold text-slate-300 ring-1 ring-white/10">
                      {p.localTitle}
                    </span>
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
                  <div className="flex items-start gap-2 text-xs text-amber-300/90">
                    <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{p.privacyNote}</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-amber-400 transition group-hover:translate-x-1">
                    Sign In as {p.title}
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
