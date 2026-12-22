import React, { useState } from 'react';
import {
  Anchor,
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Edit3,
  FileText,
  FolderOpen,
  Lock,
  PackageCheck,
  Plane,
  Ship,
  Sliders,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLE_PROFILES } from '../data/roles';
import {
  calculateShipmentLandedCost,
  formatForeignCurrency,
  formatLakhCrore,
  formatPKR,
} from '../utils/format';
import { CurrencyCode, ImportDocument, ShipmentStage } from '../types';
import { ExchangeRateBar } from '../components/ExchangeRateBar';
import { PageHeaderBanner } from '../components/PageHeaderBanner';

const STAGES: ShipmentStage[] = ['On the Way', 'Reached Port', 'Customs Checking', 'Cleared'];

export const ShippingCostPage: React.FC = () => {
  const {
    state,
    currentRole,
    advanceShipmentStage,
    updateShipmentCosts,
    addImportDocument,
    receiveShipmentToGodown,
  } = useApp();
  const profile = ROLE_PROFILES[currentRole];
  const [tab, setTab] = useState<'tracking' | 'calculator' | 'vault'>('tracking');
  const [editingShipId, setEditingShipId] = useState<string | null>(null);
  const [costForm, setCostForm] = useState({
    freightPkr: 0,
    customsDutyPkr: 0,
    clearingAgentPkr: 0,
    truckRentPkr: 0,
  });

  const [calcForeignPrice, setCalcForeignPrice] = useState(1795);
  const [calcCurrency, setCalcCurrency] = useState<CurrencyCode>('USD');
  const [calcQty, setCalcQty] = useState(1);
  const [calcFreight, setCalcFreight] = useState(28000);
  const [calcCustoms, setCalcCustoms] = useState(48000);
  const [calcAgent, setCalcAgent] = useState(12000);
  const [calcTruck, setCalcTruck] = useState(12000);
  const [marginPct, setMarginPct] = useState(20);

  const [docShipmentId, setDocShipmentId] = useState(state.shipments[0]?.id ?? '');
  const [docType, setDocType] = useState<ImportDocument['type']>('Customs GD Paper');
  const [docFileName, setDocFileName] = useState('');

  const calcRate = state.exchangeRates[calcCurrency];
  const calcBaseTotalPkr = Math.round(calcForeignPrice * calcQty * calcRate);
  const calcExtraTotalPkr = calcFreight + calcCustoms + calcAgent + calcTruck;
  const calcGrandTotalPkr = Math.max(1, calcBaseTotalPkr + calcExtraTotalPkr);
  const calcPerMachinePkr = Math.round(calcGrandTotalPkr / Math.max(1, calcQty));
  const suggestedSellPerMachine = Math.round(calcPerMachinePkr * (1 + marginPct / 100));
  const profitPerMachine = suggestedSellPerMachine - calcPerMachinePkr;

  const pctBase = Math.round((calcBaseTotalPkr / calcGrandTotalPkr) * 100);
  const pctFreight = Math.round((calcFreight / calcGrandTotalPkr) * 100);
  const pctCustoms = Math.round((calcCustoms / calcGrandTotalPkr) * 100);
  const pctLocal = Math.max(0, 100 - pctBase - pctFreight - pctCustoms);

  const loadPreset = (preset: 'guide5lakh' | 'laser' | 'compressor') => {
    if (preset === 'guide5lakh') {
      setCalcCurrency('USD');
      setCalcForeignPrice(1795);
      setCalcQty(1);
      setCalcFreight(28000);
      setCalcCustoms(48000);
      setCalcAgent(12000);
      setCalcTruck(12000);
      setMarginPct(20);
    } else if (preset === 'laser') {
      setCalcCurrency('USD');
      setCalcForeignPrice(18500);
      setCalcQty(2);
      setCalcFreight(540000);
      setCalcCustoms(1380000);
      setCalcAgent(165000);
      setCalcTruck(195000);
      setMarginPct(18);
    } else {
      setCalcCurrency('EUR');
      setCalcForeignPrice(4200);
      setCalcQty(2);
      setCalcFreight(260000);
      setCalcCustoms(390000);
      setCalcAgent(65000);
      setCalcTruck(35000);
      setMarginPct(25);
    }
  };

  const handleUploadDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docShipmentId) return;
    const fname =
      docFileName.trim() ||
      `${docType.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
    addImportDocument({
      shipmentId: docShipmentId,
      type: docType,
      fileName: fname,
      uploadedAt: new Date().toISOString().split('T')[0],
      uploadedBy: profile.userName,
      fileSize: '540 KB',
    });
    setDocFileName('');
  };

  return (
    <div>
      <PageHeaderBanner
        partTag="PART 2 • SHIPPING, PORT CUSTOMS & REAL COST"
        urduSubtitle="Vessel Tracking, Customs Vault & Automated Landed Cost Calculator"
        title="Shipment Tracking, Document Vault & Landed Cost Calculator"
        description="Track every container across 4 port clearance stages, keep import paperwork (B/L, Commercial Invoice, Customs GD) safe in the cloud vault, and auto-calculate each machine's exact landed cost in PKR."
        actions={
          profile.canSeeLandedCost ? (
            <button
              onClick={() => setTab('calculator')}
              className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold"
            >
              <Calculator className="h-4 w-4" />
              Open Real Cost Calculator
            </button>
          ) : undefined
        }
        keyPoints={[
          {
            label: '1. 4-Stage Port Tracker',
            title: 'Real-Time Container Visibility',
            detail:
              'Monitor every shipment through On the Way → Reached Karachi/Dry Port → Customs Checking → Cleared & Unloaded.',
            accent: 'amber',
          },
          {
            label: '2. Exact Landed Cost',
            title: '5 Lakh Machine + 1 Lakh Expenses = 6 Lakh',
            detail:
              'Automatically sums purchase price (PKR) + freight + customs duties + clearing agent fees + local truck rent.',
            accent: 'emerald',
          },
          {
            label: '3. Document Vault',
            title: 'Zero Lost Import Paperwork',
            detail:
              'Store Supplier Invoices, Packing Lists, Bill of Lading, and Customs GD scans linked directly to each container.',
            accent: 'blue',
          },
        ]}
      />

      <ExchangeRateBar />

      {/* Tabs */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab('tracking')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'tracking'
                ? 'btn-gold'
                : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
            }`}
          >
            <Ship className="h-4 w-4" />
            Shipment &amp; Port Tracking ({state.shipments.length})
          </button>

          {profile.canSeeLandedCost && (
            <button
              onClick={() => setTab('calculator')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                tab === 'calculator'
                  ? 'btn-gold'
                  : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
              }`}
            >
              <Calculator className="h-4 w-4" />
              Real Machine Cost Calculator (PKR)
            </button>
          )}

          <button
            onClick={() => setTab('vault')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'vault'
                ? 'btn-gold'
                : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
            }`}
          >
            <FolderOpen className="h-4 w-4" />
            Paper Folder / Document Vault ({state.documents.length})
          </button>
        </div>
        {tab !== 'tracking' && (
          <button
            onClick={() => setTab('tracking')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-bold text-slate-200 hover:bg-amber-400 hover:text-slate-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Port Tracking
          </button>
        )}
      </div>

      {/* TAB 1: Port Tracking */}
      {tab === 'tracking' && (
        <div className="space-y-4">
          {state.shipments.map((ship) => {
            const stageIndex = STAGES.indexOf(ship.stage);
            const costs = calculateShipmentLandedCost(ship);
            const docCount = state.documents.filter((d) => d.shipmentId === ship.id).length;

            return (
              <div
                key={ship.id}
                className="dubai-card rounded-2xl p-5 transition hover:border-amber-400/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-code inline-flex items-center gap-1.5 rounded-md bg-amber-400/15 px-2.5 py-0.5 text-xs font-extrabold text-amber-300 ring-1 ring-amber-400/30">
                        {ship.transportMode === 'Air Cargo' ? (
                          <Plane className="h-3.5 w-3.5" />
                        ) : (
                          <Ship className="h-3.5 w-3.5" />
                        )}
                        {ship.containerNo}
                      </span>
                      <span className="rounded-full bg-white/[0.08] px-2.5 py-0.5 text-xs font-bold text-slate-300">
                        {ship.poNumber}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs font-bold text-sky-300">
                        <Anchor className="h-3 w-3" />
                        {ship.portName}
                      </span>
                    </div>

                    <h3 className="font-display mt-2 text-lg font-extrabold text-white">
                      {ship.machineModel}{' '}
                      <span className="text-sm font-semibold text-slate-400">
                        (×{ship.quantity} units)
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Vessel / Flight: <strong className="text-slate-200">{ship.vesselName}</strong>{' '}
                      • ETA: <strong className="text-slate-200">{ship.etaDate}</strong> • {docCount}{' '}
                      paper(s) in vault
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {profile.canSeeLandedCost && (
                      <button
                        onClick={() => {
                          setEditingShipId(ship.id);
                          setCostForm({
                            freightPkr: ship.freightPkr,
                            customsDutyPkr: ship.customsDutyPkr,
                            clearingAgentPkr: ship.clearingAgentPkr,
                            truckRentPkr: ship.truckRentPkr,
                          });
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-bold text-slate-200 hover:bg-white/15"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-amber-400" />
                        Edit Port Costs
                      </button>
                    )}

                    {ship.stage !== 'Cleared' && (
                      <button
                        onClick={() => advanceShipmentStage(ship.id)}
                        className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold"
                      >
                        Move to &ldquo;{STAGES[stageIndex + 1]}&rdquo;
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}

                    {ship.stage === 'Cleared' && !ship.unloadedToGodown && (
                      <button
                        onClick={() =>
                          receiveShipmentToGodown(
                            ship.id,
                            'Sundar Godown — Receiving Bay',
                            Math.round(costs.perMachineLandedPkr * 1.22)
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
                      >
                        <PackageCheck className="h-4 w-4" />
                        Unload to Godown &amp; Generate QR
                      </button>
                    )}

                    {ship.unloadedToGodown && (
                      <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                        <CheckCircle2 className="h-4 w-4" />
                        Unloaded in Godown
                      </span>
                    )}
                  </div>
                </div>

                {/* 4-Stage Visual Tracker */}
                <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {STAGES.map((st, idx) => {
                    const done = idx <= stageIndex;
                    const active = idx === stageIndex;
                    return (
                      <div
                        key={st}
                        className={`rounded-xl border px-3.5 py-2.5 text-xs transition ${
                          active
                            ? 'border-amber-400 bg-amber-400/15 text-amber-200 ring-1 ring-amber-400/40'
                            : done
                            ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                            : 'border-white/10 bg-white/[0.03] text-slate-500'
                        }`}
                      >
                        <div className="flex items-center justify-between font-extrabold">
                          <span>STAGE {idx + 1}</span>
                          {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                        </div>
                        <div className="mt-0.5 font-bold">{st}</div>
                      </div>
                    );
                  })}
                </div>

                {profile.canSeeLandedCost ? (
                  <div className="mt-4 grid gap-2.5 rounded-2xl bg-white/[0.03] p-3.5 text-xs ring-1 ring-white/10 sm:grid-cols-5 tabular-nums">
                    <div>
                      <span className="text-slate-400">Foreign Cost (PKR)</span>
                      <div className="font-extrabold text-white">
                        {formatLakhCrore(costs.purchaseTotalPkr)}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {formatForeignCurrency(ship.unitForeignPrice * ship.quantity, ship.currency)}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-400">Ship/Air Freight</span>
                      <div className="font-extrabold text-white">{formatPKR(ship.freightPkr)}</div>
                    </div>
                    <div>
                      <span className="text-slate-400">Port Customs &amp; Tax</span>
                      <div className="font-extrabold text-white">
                        {formatPKR(ship.customsDutyPkr)}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-400">Agent + Truck Rent</span>
                      <div className="font-extrabold text-white">
                        {formatPKR(ship.clearingAgentPkr + ship.truckRentPkr)}
                      </div>
                    </div>
                    <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-200">
                        Real Cost / Machine
                      </span>
                      <div className="text-sm font-extrabold text-emerald-300">
                        {formatLakhCrore(costs.perMachineLandedPkr)}
                      </div>
                      <div className="text-[10px] text-white">
                        {formatPKR(costs.perMachineLandedPkr)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-amber-500/10 px-3.5 py-2.5 text-xs font-semibold text-amber-200 ring-1 ring-amber-400/30">
                    <Lock className="h-3.5 w-3.5 text-amber-300" />
                    Import purchase price and landed cost breakdown are hidden for your role.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: Landed Cost Calculator + Gold Margin Slider */}
      {tab === 'calculator' && profile.canSeeLandedCost && (
        <div className="space-y-4">
          <div className="dubai-card flex flex-wrap items-center gap-2 rounded-2xl px-4 py-3 text-xs">
            <span className="font-extrabold text-amber-300">Quick Examples:</span>
            <button
              onClick={() => loadPreset('guide5lakh')}
              className="rounded-lg bg-amber-400/15 px-3 py-1.5 font-bold text-amber-300 ring-1 ring-amber-400/35 hover:bg-amber-400/25"
            >
              Guide Example (5 Lakh + 1 Lakh = 6 Lakh)
            </button>
            <button
              onClick={() => loadPreset('laser')}
              className="rounded-lg bg-white/[0.06] px-3 py-1.5 font-bold text-slate-200 ring-1 ring-white/10 hover:bg-white/15"
            >
              Bodor 3kW Fiber Laser (China)
            </button>
            <button
              onClick={() => loadPreset('compressor')}
              className="rounded-lg bg-white/[0.06] px-3 py-1.5 font-bold text-slate-200 ring-1 ring-white/10 hover:bg-white/15"
            >
              Keller 30HP Compressor (Germany)
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="dubai-card rounded-2xl p-6 lg:col-span-7">
              <h2 className="font-display text-lg font-extrabold text-white">
                Automatic Real Cost Calculator (Landed Cost)
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Enter foreign unit price + freight + customs + agent + truck rent — real cost and
                profit margin update live.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-slate-300">Foreign Currency</label>
                  <select
                    value={calcCurrency}
                    onChange={(e) => setCalcCurrency(e.target.value as CurrencyCode)}
                    className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm font-semibold"
                  >
                    <option value="USD">US Dollar ($) — Rs. {state.exchangeRates.USD}</option>
                    <option value="CNY">Chinese Yuan (¥) — Rs. {state.exchangeRates.CNY}</option>
                    <option value="EUR">Euro (€) — Rs. {state.exchangeRates.EUR}</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-300">
                    Original Price Abroad ({calcCurrency} / unit)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={calcForeignPrice}
                    onChange={(e) => setCalcForeignPrice(Number(e.target.value))}
                    className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-300">Quantity in Container</label>
                  <input
                    type="number"
                    min={1}
                    value={calcQty}
                    onChange={(e) => setCalcQty(Math.max(1, Number(e.target.value)))}
                    className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-300">
                    Ship / Air Freight Charges (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={calcFreight}
                    onChange={(e) => setCalcFreight(Number(e.target.value))}
                    className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-300">
                    Port Customs Duty &amp; Taxes (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={calcCustoms}
                    onChange={(e) => setCalcCustoms(Number(e.target.value))}
                    className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-300">
                    Clearing Agent Fee &amp; Port Labor (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={calcAgent}
                    onChange={(e) => setCalcAgent(Number(e.target.value))}
                    className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm font-bold tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-300">
                    Local Truck Rent (Port to Godown Gate) (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={calcTruck}
                    onChange={(e) => setCalcTruck(Number(e.target.value))}
                    className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm font-bold tabular-nums"
                  />
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-amber-400/25 bg-amber-400/10 p-4">
                <div className="flex items-center justify-between text-xs font-bold text-amber-200">
                  <span className="inline-flex items-center gap-1.5">
                    <Sliders className="h-4 w-4 text-amber-400" />
                    Target Profit Margin Slider
                  </span>
                  <span className="rounded-full bg-amber-400 px-2.5 py-0.5 font-extrabold text-slate-950 tabular-nums">
                    +{marginPct}% Margin
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={45}
                  step={1}
                  value={marginPct}
                  onChange={(e) => setMarginPct(Number(e.target.value))}
                  className="ops-slider mt-3 w-full"
                />
                <div className="mt-1.5 flex justify-between text-[11px] font-semibold text-slate-400">
                  <span>5% Wholesale</span>
                  <span>20% Standard</span>
                  <span>45% Premium</span>
                </div>
              </div>
            </div>

            <div className="dubai-card-gold flex flex-col justify-between rounded-3xl p-6 text-white lg:col-span-5 tabular-nums">
              <div>
                <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-extrabold text-emerald-300 ring-1 ring-emerald-400/35">
                  EXACT LANDED COST RESULT
                </span>
                <div className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Final Real Cost Per Machine
                </div>
                <div className="font-display mt-1 text-4xl font-extrabold text-emerald-400">
                  {formatLakhCrore(calcPerMachinePkr)}
                </div>
                <div className="mt-0.5 text-sm font-semibold text-slate-200">
                  {formatPKR(calcPerMachinePkr)} per unit
                </div>

                <div className="mt-5">
                  <div className="mb-1.5 flex justify-between text-[11px] font-semibold text-slate-300">
                    <span>Cost Breakdown</span>
                    <span>100%</span>
                  </div>
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/10">
                    <div style={{ width: `${pctBase}%` }} className="bg-sky-400" />
                    <div style={{ width: `${pctFreight}%` }} className="bg-amber-400" />
                    <div style={{ width: `${pctCustoms}%` }} className="bg-rose-500" />
                    <div style={{ width: `${pctLocal}%` }} className="bg-emerald-400" />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-3 text-[10px] font-semibold text-slate-300">
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-sky-400" />Machine {pctBase}%</span>
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-400" />Freight {pctFreight}%</span>
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-rose-500" />Customs {pctCustoms}%</span>
                    <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-400" />Agent/Truck {pctLocal}%</span>
                  </div>
                </div>

                <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Original Machine Price (PKR)</span>
                    <span className="font-bold">{formatPKR(calcBaseTotalPkr)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Freight + Customs + Agent + Truck</span>
                    <span className="font-bold">{formatPKR(calcExtraTotalPkr)}</span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-extrabold">
                    <span>Total Container ({calcQty} pcs)</span>
                    <span>{formatPKR(calcGrandTotalPkr)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-2xl bg-[#070b15]/80 p-4 ring-1 ring-amber-400/25">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>Recommended Selling Rate (+{marginPct}%)</span>
                  <span className="font-extrabold text-amber-300">
                    {formatLakhCrore(suggestedSellPerMachine)}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs text-slate-300">
                  <span>Clean Profit Per Machine</span>
                  <span className="font-extrabold text-emerald-400">
                    +{formatPKR(profitPerMachine)} ({formatLakhCrore(profitPerMachine)})
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Document Vault */}
      {tab === 'vault' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={handleUploadDoc} className="dubai-card rounded-2xl p-5 lg:col-span-4">
            <h3 className="font-display text-base font-extrabold text-white">
              Upload Import Paper to Vault
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Supplier Bills, Packing Lists, Bill of Lading &amp; Customs GD safely stored online.
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-300">Container / Shipment</label>
                <select
                  value={docShipmentId}
                  onChange={(e) => setDocShipmentId(e.target.value)}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                >
                  {state.shipments.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.containerNo} — {s.machineModel}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Paper Type</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as ImportDocument['type'])}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                >
                  <option value="Supplier Invoice">Supplier Invoice</option>
                  <option value="Packing List">Packing List</option>
                  <option value="Bill of Lading">Bill of Lading (B/L)</option>
                  <option value="Customs GD Paper">Customs GD Paper</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">File Name / Scan Title</label>
                <input
                  value={docFileName}
                  onChange={(e) => setDocFileName(e.target.value)}
                  placeholder="e.g. WeBOC_Customs_Clearance.pdf"
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold"
              >
                <Upload className="h-4 w-4" />
                Save Paper to Cloud Vault
              </button>
            </div>
          </form>

          <div className="space-y-3 lg:col-span-8">
            {state.documents.map((d) => {
              const ship = state.shipments.find((s) => s.id === d.shipmentId);
              return (
                <div
                  key={d.id}
                  className="dubai-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-white">{d.fileName}</span>
                        <span className="rounded-full bg-white/[0.08] px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                          {d.type}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-slate-400">
                        Container:{' '}
                        <strong className="font-mono-code text-slate-200">
                          {ship?.containerNo ?? 'Archived'}
                        </strong>{' '}
                        • Uploaded {d.uploadedAt} by {d.uploadedBy} ({d.fileSize})
                      </div>
                    </div>
                  </div>
                  <span className="rounded-lg bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                    Cloud Safe ✓
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Edit Container Port Costs Modal */}
      {editingShipId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateShipmentCosts(editingShipId, costForm);
              setEditingShipId(null);
            }}
            className="dubai-card w-full max-w-md rounded-3xl p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-white">
                Edit Container Port &amp; Customs Costs
              </h3>
              <button type="button" onClick={() => setEditingShipId(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-300">Ship / Air Freight (PKR)</label>
                <input
                  type="number"
                  min={0}
                  value={costForm.freightPkr}
                  onChange={(e) => setCostForm({ ...costForm, freightPkr: Number(e.target.value) })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Port Customs Duty &amp; Taxes (PKR)</label>
                <input
                  type="number"
                  min={0}
                  value={costForm.customsDutyPkr}
                  onChange={(e) =>
                    setCostForm({ ...costForm, customsDutyPkr: Number(e.target.value) })
                  }
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Clearing Agent &amp; Port Labor (PKR)</label>
                <input
                  type="number"
                  min={0}
                  value={costForm.clearingAgentPkr}
                  onChange={(e) =>
                    setCostForm({ ...costForm, clearingAgentPkr: Number(e.target.value) })
                  }
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Local Truck Rent to Warehouse (PKR)</label>
                <input
                  type="number"
                  min={0}
                  value={costForm.truckRentPkr}
                  onChange={(e) => setCostForm({ ...costForm, truckRentPkr: Number(e.target.value) })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm font-bold tabular-nums"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingShipId(null)}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-400 hover:bg-white/10"
              >
                Cancel
              </button>
              <button type="submit" className="btn-gold rounded-xl px-5 py-2 text-sm font-extrabold">
                Save &amp; Recalculate
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
