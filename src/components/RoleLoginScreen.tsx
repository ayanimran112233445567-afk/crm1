import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Cloud,
  Crown,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Ship,
  Sun,
  TrendingUp,
  Warehouse,
  Wrench,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isFirebaseConfigured } from '../lib/firebase';
import { DEMO_STAFF_CREDENTIALS, loadLastUsedEmail } from '../lib/staffAuth';
import { UserRole } from '../types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ROLE_ICON_MAP: Record<UserRole, React.ReactNode> = {
  owner: <Crown className="h-4 w-4" />,
  importer: <Ship className="h-4 w-4" />,
  godown: <Warehouse className="h-4 w-4" />,
  sales: <TrendingUp className="h-4 w-4" />,
  technician: <Wrench className="h-4 w-4" />,
};

export const RoleLoginScreen: React.FC = () => {
  const { state, signInStaff, firebaseStatus, theme, toggleTheme } = useApp();
  const [email, setEmail] = useState<string>(() => loadLastUsedEmail());
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      await signInStaff(trimmedEmail, trimmedPassword, rememberMe);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleOneClickSignIn = async (demoEmail: string, demoPassword: string) => {
    setError(null);
    setEmail(demoEmail);
    setPassword(demoPassword);
    setLoading(true);
    try {
      await signInStaff(demoEmail, demoPassword, rememberMe);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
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
      <div className="mx-auto my-6 grid w-full max-w-5xl items-stretch gap-6 lg:grid-cols-12">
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
              Sign in with your assigned corporate email and password — or tap a saved staff profile
              below for instant 1-click access. Your session stays saved on this device until you
              Sign Out.
            </p>

            <div className="mt-6 space-y-3">
              <div className="rounded-2xl bg-white/[0.04] p-3.5 ring-1 ring-white/10">
                <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300">
                  <Lock className="h-4 w-4" />
                  Firebase Auth + Custom Claims
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  5 isolated roles (Boss/Owner, Importer, Warehouse, Sales, Technician) with strict
                  route guards and zero in-app role switching.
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

        {/* Right Email & Password + 1-Click Saved Login Wall */}
        <div className="dubai-card flex flex-col justify-center rounded-3xl p-6 sm:p-8 lg:col-span-7">
          {/* 1-Click Saved Accounts Strip (Always visible in Pre-Firebase Mode for effortless 1-click entry) */}
          {!isFirebaseConfigured && (
            <div className="mb-6 rounded-2xl border border-amber-400/30 bg-amber-400/[0.06] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-400">
                  <Zap className="h-4 w-4" />
                  1-Click Saved Login (Instant Open)
                </div>
                <span className="text-[11px] font-semibold text-slate-400">
                  Tap any role to open immediately
                </span>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {DEMO_STAFF_CREDENTIALS.map((cred) => (
                  <button
                    key={cred.role}
                    type="button"
                    disabled={loading}
                    onClick={() => handleOneClickSignIn(cred.email, cred.password)}
                    className={`group flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition disabled:opacity-60 ${
                      cred.role === 'owner'
                        ? 'border-amber-400/60 bg-amber-400/15 hover:bg-amber-400 hover:text-slate-950 sm:col-span-2'
                        : 'border-white/10 bg-white/[0.04] hover:border-amber-400/50 hover:bg-amber-400/10'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          cred.role === 'owner'
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-white/[0.06] text-amber-400'
                        }`}
                      >
                        {ROLE_ICON_MAP[cred.role]}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-extrabold text-white group-hover:text-inherit">
                          {cred.title}
                        </div>
                        <div className="truncate text-[10px] text-slate-400 group-hover:text-inherit/80">
                          {cred.userName} • {cred.email}
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-400/20 px-2 py-1 text-[10px] font-extrabold text-amber-300 group-hover:bg-slate-950/15 group-hover:text-inherit">
                      Open
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mb-4">
            <h2 className="font-display text-lg font-extrabold text-white">
              Or Sign In With Email &amp; Password
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Your login stays saved on this device when &ldquo;Keep me signed in&rdquo; is checked.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">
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
                  className="dubai-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm font-medium"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-400">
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
                  className="dubai-input w-full rounded-xl py-2.5 pl-10 pr-11 text-sm font-medium"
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

            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-300">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 accent-amber-400"
              />
              <span>Keep me signed in on this device (auto-open next time)</span>
            </label>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-gold flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-extrabold transition disabled:opacity-60"
            >
              <span>{loading ? 'Signing In...' : 'Sign In to Workspace'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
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
