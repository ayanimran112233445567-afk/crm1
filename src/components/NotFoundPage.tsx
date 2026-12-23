import React from 'react';
import { ArrowLeft, Compass, Home, ShieldAlert } from 'lucide-react';

interface Props {
  pathname: string;
  onGoHome: () => void;
  onGoBack: () => void;
}

export const NotFoundPage: React.FC<Props> = ({ pathname, onGoHome, onGoBack }) => {
  return (
    <div className="dubai-canvas flex min-h-screen items-center justify-center px-4 py-12">
      <div className="dubai-card-gold w-full max-w-lg rounded-3xl p-8 text-center shadow-2xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-400 ring-1 ring-amber-400/35">
          <ShieldAlert className="h-8 w-8" />
        </div>

        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-rose-300 ring-1 ring-rose-400/30">
          Error 404 • Route Not Found
        </div>

        <h1 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-white">
          Page Not Found
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          The requested path{' '}
          <code className="font-mono-code rounded bg-white/10 px-2 py-0.5 text-xs text-amber-300">
            {pathname}
          </code>{' '}
          does not exist in PakMach Ops.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onGoBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.06] px-4 py-2.5 text-xs font-extrabold text-white transition hover:border-amber-400 hover:text-amber-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-extrabold transition"
          >
            <Home className="h-4 w-4" />
            Return to Workspace
          </button>
        </div>

        <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-white/10 pt-4 text-[11px] text-slate-400">
          <Compass className="h-3.5 w-3.5 text-amber-400" />
          Protected routes require authenticated role credentials.
        </div>
      </div>
    </div>
  );
};
