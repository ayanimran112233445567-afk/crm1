import React from 'react';
import { Activity, Anchor, ShieldCheck, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLE_PROFILES } from '../data/roles';
import { formatLakhCrore } from '../utils/format';

/**
 * BMA-Capital style institutional live telemetry & FX ticker strip.
 * Strictly respects role-based Privacy Lock (hides FX/financials for restricted staff).
 */
export const MarketTickerBar: React.FC = () => {
  const { state, currentRole } = useApp();
  const profile = ROLE_PROFILES[currentRole];

  const readyUnits = state.machines.filter((m) => m.status === 'Ready in Godown').length;
  const activeContainers = state.shipments.filter((s) => !s.unloadedToGodown).length;
  const godownValue = state.machines
    .filter((m) => m.status === 'Ready in Godown' || m.status === 'Booked')
    .reduce((s, m) => s + m.landedCostPkr, 0);

  return (
    <div className="no-print border-b border-amber-400/15 bg-[#050811] px-3 py-1.5 text-[11px] text-slate-300 sm:px-5">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
          <span className="inline-flex shrink-0 items-center gap-1.5 font-extrabold uppercase tracking-wider text-amber-400">
            <Activity className="h-3.5 w-3.5 text-emerald-400" />
            LIVE OPS DESK
          </span>

          {profile.canSeeForeignPrice && (
            <>
              <span className="text-slate-600">|</span>
              <span className="shrink-0">
                <strong className="text-slate-400">USD/PKR</strong>{' '}
                <strong className="font-mono-code text-emerald-400">
                  {state.exchangeRates.USD.toFixed(2)}
                </strong>
              </span>
              <span className="shrink-0">
                <strong className="text-slate-400">CNY/PKR</strong>{' '}
                <strong className="font-mono-code text-sky-400">
                  {state.exchangeRates.CNY.toFixed(2)}
                </strong>
              </span>
              <span className="shrink-0">
                <strong className="text-slate-400">EUR/PKR</strong>{' '}
                <strong className="font-mono-code text-amber-300">
                  {state.exchangeRates.EUR.toFixed(2)}
                </strong>
              </span>
            </>
          )}

          <span className="text-slate-600">|</span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <Anchor className="h-3 w-3 text-amber-400" />
            <strong className="text-white">{activeContainers}</strong> Containers At Port/Sea
          </span>

          <span className="hidden shrink-0 items-center gap-1 sm:inline-flex">
            <TrendingUp className="h-3 w-3 text-emerald-400" />
            <strong className="text-white">{readyUnits}</strong> Ready
            {profile.canSeeLandedCost && (
              <span className="text-amber-300">({formatLakhCrore(godownValue)})</span>
            )}
          </span>
        </div>

        <div className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap text-[10px] font-bold text-slate-400 lg:flex">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          <span>{state.company.ntnNumber}</span>
          <span className="text-slate-600">•</span>
          <span className="text-emerald-400">Live Cloud</span>
        </div>
      </div>
    </div>
  );
};
