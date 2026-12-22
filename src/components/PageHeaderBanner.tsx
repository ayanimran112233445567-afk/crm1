import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Info, Sparkles } from 'lucide-react';

export interface KeyPointItem {
  label: string;
  title: string;
  detail: string;
  accent?: 'blue' | 'emerald' | 'amber';
}

interface Props {
  partTag: string;
  urduSubtitle: string;
  title: string;
  description: string;
  keyPoints: KeyPointItem[];
  actions?: React.ReactNode;
}

const ACCENT_MAP = {
  blue: 'bg-sky-500/15 text-sky-300 ring-sky-400/30',
  emerald: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/30',
  amber: 'bg-amber-400/15 text-amber-300 ring-amber-400/35',
};

export const PageHeaderBanner: React.FC<Props> = ({
  partTag,
  urduSubtitle,
  title,
  description,
  keyPoints,
  actions,
}) => {
  // Collapsed by default so KPIs, supplier lists, and live tables appear immediately above the fold
  const [showKeyPoints, setShowKeyPoints] = useState(false);

  return (
    <section className="no-print mb-4 overflow-hidden rounded-2xl border border-amber-400/20 dubai-hero text-white shadow-xl">
      <div className="dubai-grid-overlay px-5 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 ring-1 ring-amber-400/35">
                <Sparkles className="h-3 w-3" />
                {partTag}
              </span>
              <span className="rounded-full bg-white/[0.08] px-2.5 py-0.5 text-[11px] font-semibold text-slate-200 ring-1 ring-white/10">
                {urduSubtitle}
              </span>
            </div>

            <h1 className="font-display mt-2 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              {title}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">{description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {actions}
            {keyPoints.length > 0 && (
              <button
                type="button"
                onClick={() => setShowKeyPoints((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.07] px-3 py-2 text-xs font-bold text-slate-200 ring-1 ring-white/15 transition hover:bg-white/[0.12]"
              >
                <Info className="h-3.5 w-3.5 text-amber-300" />
                {showKeyPoints ? 'Hide Key Points' : 'Show Key Points'}
                {showKeyPoints ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>
        </div>

        {showKeyPoints && keyPoints.length > 0 && (
          <div className="mt-4 grid gap-3 border-t border-white/10 pt-4 md:grid-cols-3">
            {keyPoints.map((kp, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-[#070b15]/70 p-3.5 ring-1 ring-white/10 backdrop-blur-xs"
              >
                <span
                  className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ring-1 ${
                    ACCENT_MAP[kp.accent ?? (idx === 0 ? 'amber' : idx === 1 ? 'emerald' : 'blue')]
                  }`}
                >
                  {kp.label}
                </span>
                <div className="mt-1.5 text-xs font-extrabold text-white">{kp.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{kp.detail}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
