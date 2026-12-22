import React, { useState } from 'react';
import { Coins, Edit3, Check, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLE_PROFILES } from '../data/roles';

export const ExchangeRateBar: React.FC = () => {
  const { state, currentRole, updateExchangeRates } = useApp();
  const profile = ROLE_PROFILES[currentRole];
  const [editing, setEditing] = useState(false);
  const [usd, setUsd] = useState(String(state.exchangeRates.USD));
  const [cny, setCny] = useState(String(state.exchangeRates.CNY));
  const [eur, setEur] = useState(String(state.exchangeRates.EUR));

  if (!profile.canSeeForeignPrice) return null;

  const handleSave = () => {
    const parsedUsd = Number(usd) || state.exchangeRates.USD;
    const parsedCny = Number(cny) || state.exchangeRates.CNY;
    const parsedEur = Number(eur) || state.exchangeRates.EUR;
    updateExchangeRates({ USD: parsedUsd, CNY: parsedCny, EUR: parsedEur });
    setEditing(false);
  };

  return (
    <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl dubai-card px-4 py-2.5 text-xs">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 font-bold text-amber-300">
          <Coins className="h-4 w-4 text-amber-400" />
          Today&apos;s FX Desk:
        </span>

        {editing ? (
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-300">$1 USD =</span>
              <input
                type="number"
                step="0.5"
                value={usd}
                onChange={(e) => setUsd(e.target.value)}
                className="dubai-input w-20 rounded-lg px-2 py-1 font-mono-code text-xs"
              />
            </label>
            <label className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-300">¥1 CNY =</span>
              <input
                type="number"
                step="0.1"
                value={cny}
                onChange={(e) => setCny(e.target.value)}
                className="dubai-input w-20 rounded-lg px-2 py-1 font-mono-code text-xs"
              />
            </label>
            <label className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-300">€1 EUR =</span>
              <input
                type="number"
                step="0.5"
                value={eur}
                onChange={(e) => setEur(e.target.value)}
                className="dubai-input w-20 rounded-lg px-2 py-1 font-mono-code text-xs"
              />
            </label>
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1 font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              <Check className="h-3.5 w-3.5" />
              Save Rates
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 tabular-nums">
            <span className="rounded-lg bg-white/[0.06] px-2.5 py-1 font-mono-code font-bold text-white ring-1 ring-white/10">
              $1 USD = Rs. {state.exchangeRates.USD}
            </span>
            <span className="rounded-lg bg-white/[0.06] px-2.5 py-1 font-mono-code font-bold text-white ring-1 ring-white/10">
              ¥1 CNY = Rs. {state.exchangeRates.CNY}
            </span>
            <span className="rounded-lg bg-white/[0.06] px-2.5 py-1 font-mono-code font-bold text-white ring-1 ring-white/10">
              €1 EUR = Rs. {state.exchangeRates.EUR}
            </span>
            <span
              className="hidden items-center gap-1 rounded-lg bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-400 ring-1 ring-emerald-400/25 xl:inline-flex"
              title="Updating today's rate only applies to new Purchase Orders and quotes. Past paid orders keep their locked historical exchange rate."
            >
              <Lock className="h-3 w-3" />
              New Orders Only (Past FX Locked)
            </span>
          </div>
        )}
      </div>

      {!editing && (
        <button
          onClick={() => {
            setUsd(String(state.exchangeRates.USD));
            setCny(String(state.exchangeRates.CNY));
            setEur(String(state.exchangeRates.EUR));
            setEditing(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400/10 px-3 py-1 font-bold text-amber-300 ring-1 ring-amber-400/30 transition hover:bg-amber-400/20"
        >
          <Edit3 className="h-3.5 w-3.5" />
          Update Today&apos;s Rate
        </button>
      )}
    </div>
  );
};
