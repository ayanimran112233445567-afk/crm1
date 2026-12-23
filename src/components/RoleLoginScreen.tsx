import React, { useState } from 'react';
import {
  AlertCircle,
  Building2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  ArrowRight,
  Database,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isFirebaseConfigured } from '../lib/firebase';
import { DEMO_STAFF_CREDENTIALS } from '../lib/staffAuth';

export const RoleLoginScreen: React.FC = () => {
  const { state, signInStaff, firebaseStatus, theme, toggleTheme } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDemoDrawer, setShowDemoDrawer] = useState(false);

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      setError('Please enter both your staff email address and password.');
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Please enter a valid corporate email address (e.g., owner@alrehmanmachinery.pk).');
      return;
    }

    setLoading(true);
    try {
      await signInStaff(trimmedEmail, trimmedPassword);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  };

  return (
    <div className="dubai-canvas flex min-h-screen flex-col justify-between px-4 py-6 sm:px-8">
      {/* Top Bar */}
      <div className="light-surface mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 via-amber-500 to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/25">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-base font-extrabold tracking-tight text-white">
              {state.company.shortBrand}{' '}
              <span className="gold-gradient-text">OPS</span>
            </div>
            <div className="text-[11px] font-semibold text-amber-500">
              {state.company.hubSubtitle}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="dubai-card inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition hover:border-amber-400/50"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-slate-700" />
                <span>Dark</span>
              </>
            )}
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-400">
            <Cloud className="h-3.5 w-3.5" />
            {firebaseStatus === 'connected'
              ? 'Firebase Auth Active'
              : 'Firebase Auth Ready'}
          </div>
        </div>
      </div>

      {/* Main Auth Card */}
      <div className="mx-auto my-8 grid w-full max-w-5xl items-stretch gap-6 lg:grid-cols-12">
        {/* Left Institutional Security Overview */}
        <div className="dubai-card-gold flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 ring-1 ring-amber-400/35">
              <ShieldCheck className="h-3.5 w-3.5" />
              ROLE-LOCKED STAFF PORTAL
            </span>
            <h1 className="font-display mt-4 text-2xl font-extrabold leading-tight text-white sm:text-3xl">
              {state.company.name}
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
              Sign in with your assigned corporate email and password. Access to foreign buying
              prices, port landed costs, and monthly net profit is strictly enforced by role.
            </p>

            <div className="mt-6 space-y-3">
              <div className="rounded-2xl bg-white/[0.04] p-3.5 ring-1 ring-white/10">
                <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300">
                  <Lock className="h-4 w-4" />
                  Firebase Auth + Custom Claims
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  5 isolated roles (Boss/Owner, Importer, Warehouse, Sales, Technician) with zero
                  client-side role switching.
                </p>
              </div>
              <div className="rounded-2xl bg-white/[0.04] p-3.5 ring-1 ring-white/10">
                <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-400">
                  <Database className="h-4 w-4" />
                  Segregated Cost &amp; Profit Vault
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  Machine landed costs (`machineCosts`) and daily expenses (`expenses`) are stored
                  in restricted collections blocked from Sales, Godown &amp; Technician accounts.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-4 text-[11px] text-slate-400">
            {state.company.ntnNumber} • {state.company.address}
          </div>
        </div>

        {/* Right Email & Password Login Wall */}
        <div className="dubai-card flex flex-col justify-center rounded-3xl p-6 sm:p-8 lg:col-span-7">
          <div className="mb-6">
            <h2 className="font-display text-xl font-extrabold text-white sm:text-2xl">
              Staff Sign In
            </h2>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Enter your staff credentials to unlock your authorized workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
                Staff Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@alrehmanmachinery.pk"
                  className="dubai-input w-full rounded-xl py-3 pl-10 pr-4 text-sm font-medium"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
                Password
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="dubai-input w-full rounded-xl py-3 pl-10 pr-11 text-sm font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-amber-400"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-gold flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-extrabold transition disabled:opacity-60"
            >
              <span>{loading ? 'Verifying Credentials...' : 'Sign In to Workspace'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Collapsible Evaluation Credentials Drawer — Hidden automatically when live Firebase Auth is configured */}
          {!isFirebaseConfigured && (
            <div className="mt-6 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => setShowDemoDrawer((v) => !v)}
                className="flex w-full items-center justify-between rounded-xl bg-white/[0.04] px-3.5 py-2.5 text-xs font-bold text-slate-300 ring-1 ring-white/10 transition hover:border-amber-400/40 hover:text-amber-300"
              >
                <span>Evaluation / Demo Credentials (5 Staff Roles)</span>
                {showDemoDrawer ? (
                  <ChevronUp className="h-4 w-4 text-amber-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-amber-400" />
                )}
              </button>

              {showDemoDrawer && (
                <div className="mt-2.5 space-y-1.5 rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/10">
                  <p className="mb-2 text-[11px] text-slate-400">
                    Visible only in Pre-Firebase Evaluation Mode. Click any role to populate the
                    login form, then press <strong>Sign In to Workspace</strong>:
                  </p>
                  {DEMO_STAFF_CREDENTIALS.map((cred) => (
                    <div
                      key={cred.role}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.04] px-3 py-2 text-xs ring-1 ring-white/5"
                    >
                      <div className="min-w-0">
                        <div className="font-extrabold text-white">{cred.title}</div>
                        <div className="font-mono-code truncate text-[11px] text-slate-400">
                          {cred.email} • {cred.password}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleFillDemo(cred.email, cred.password)}
                        className="rounded-lg bg-amber-400/15 px-2.5 py-1 text-[11px] font-extrabold text-amber-300 ring-1 ring-amber-400/35 hover:bg-amber-400 hover:text-slate-950"
                      >
                        Use Account
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="mx-auto w-full max-w-5xl text-center text-[11px] text-slate-500">
        Encrypted Role-Based Access • Unauthorized access to foreign cost or profit ledgers is
        blocked at both UI and Firestore Rules level.
      </div>
    </div>
  );
};
