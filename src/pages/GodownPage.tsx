import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Lock,
  Minus,
  Package,
  Plus,
  Printer,
  QrCode,
  ScanLine,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLE_PROFILES } from '../data/roles';
import { formatLakhCrore, formatPKR, getWarrantyRemaining } from '../utils/format';
import { MachineStatus, MachineUnit, SparePart } from '../types';
import { QRCodeBox } from '../components/QRCodeBox';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { MachineIllustration } from '../components/MachineIllustration';

const MACHINE_STATUSES: MachineStatus[] = [
  'Ready in Godown',
  'Booked',
  'On the Way to Customer',
  'Installed at Factory',
  'Under Repair',
];

const STATUS_STYLE: Record<MachineStatus, string> = {
  'Ready in Godown': 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/35',
  Booked: 'bg-sky-500/15 text-sky-300 ring-sky-400/35',
  'On the Way to Customer': 'bg-amber-400/15 text-amber-300 ring-amber-400/35',
  'Installed at Factory': 'bg-violet-500/15 text-violet-300 ring-violet-400/35',
  'Under Repair': 'bg-rose-500/15 text-rose-300 ring-rose-400/35',
};

export const GodownPage: React.FC = () => {
  const {
    state,
    currentRole,
    updateMachineStatus,
    adjustSparePartStock,
    addSparePart,
    addMachineUnit,
    notify,
  } = useApp();
  const profile = ROLE_PROFILES[currentRole];

  const [tab, setTab] = useState<'machines' | 'parts'>('machines');
  const [statusFilter, setStatusFilter] = useState<MachineStatus | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [scannedMachine, setScannedMachine] = useState<MachineUnit | null>(null);
  const [showAddMachine, setShowAddMachine] = useState(false);
  const [showAddPart, setShowAddPart] = useState(false);

  const [newMachine, setNewMachine] = useState({
    modelName: '',
    category: 'CNC Machinery',
    originCountry: 'China',
    containerNo: 'MSCU-842190-4',
    godownLocation: 'Sundar Godown — Row A, Bay 05',
    landedCostPkr: 2500000,
    sellingPricePkr: 3100000,
    specs: '3-Phase 380V Industrial Spec',
  });

  const [newPart, setNewPart] = useState({
    sku: '',
    name: '',
    category: 'Blades & Cutters' as SparePart['category'],
    compatibleWith: '',
    quantity: 10,
    minStockAlert: 5,
    unitPricePkr: 4500,
    shelfLocation: 'Rack S1 - Bin 10',
  });

  const lowStockParts = state.spareParts.filter((p) => p.quantity <= p.minStockAlert);

  const filteredMachines = state.machines.filter((m) => {
    const matchesStatus = statusFilter === 'All' || m.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      m.serialNumber.toLowerCase().includes(q) ||
      m.modelName.toLowerCase().includes(q) ||
      m.containerNo.toLowerCase().includes(q) ||
      (m.customerName?.toLowerCase().includes(q) ?? false);
    return matchesStatus && matchesSearch;
  });

  const handleAddMachine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMachine.modelName.trim()) return;
    const serialNumber = `PKM-2026-GD-${String(state.machines.length + 11).padStart(3, '0')}`;
    addMachineUnit({
      serialNumber,
      modelName: newMachine.modelName.trim(),
      category: newMachine.category,
      originCountry: newMachine.originCountry,
      shipmentId: 'manual',
      containerNo: newMachine.containerNo,
      godownLocation: newMachine.godownLocation,
      status: 'Ready in Godown',
      landedCostPkr: Number(newMachine.landedCostPkr),
      sellingPricePkr: Number(newMachine.sellingPricePkr),
      receivedDate: new Date().toISOString().split('T')[0],
      specs: newMachine.specs,
      imageEmoji: '⚙️',
    });
    setNewMachine((prev) => ({ ...prev, modelName: '' }));
    setShowAddMachine(false);
  };

  const handleAddPart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPart.name.trim()) return;
    addSparePart({
      sku: newPart.sku.trim() || `PRT-${Date.now().toString().slice(-5)}`,
      name: newPart.name.trim(),
      category: newPart.category,
      compatibleWith: newPart.compatibleWith || 'General Machinery',
      quantity: Number(newPart.quantity),
      minStockAlert: Number(newPart.minStockAlert),
      unitPricePkr: Number(newPart.unitPricePkr),
      shelfLocation: newPart.shelfLocation,
    });
    setNewPart((prev) => ({ ...prev, name: '', sku: '' }));
    setShowAddPart(false);
  };

  return (
    <div>
      <PageHeaderBanner
        partTag="PART 3 • WAREHOUSE STOCK & QR STICKERS"
        urduSubtitle="Serialized Machine Inventory, QR Labels & Spare Parts Alerts"
        title="Warehouse Stock Board, QR Stickers & Spare Parts"
        description="Assign every unloaded machine a unique Serial/QR sticker, track its live operational status from warehouse bay to customer factory, and receive automatic warnings when spare parts run low."
        actions={
          (currentRole === 'owner' || currentRole === 'godown') && (
            <>
              <button
                onClick={() => setShowAddPart(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.08] px-3.5 py-2.5 text-xs font-bold text-white ring-1 ring-white/15 hover:bg-white/15"
              >
                <Wrench className="h-4 w-4 text-amber-300" />+ Add Spare Part
              </button>
              <button
                onClick={() => setShowAddMachine(true)}
                className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold"
              >
                <Plus className="h-4 w-4" />
                Register Machine &amp; QR
              </button>
            </>
          )
        }
        keyPoints={[
          {
            label: '1. Unique QR Sticker',
            title: 'Instant Mobile Scan Lookup',
            detail:
              'Click "Scan QR" on any unit to print its label and instantly view its container ID, bay location, and landed cost.',
            accent: 'amber',
          },
          {
            label: '2. 5-Stage Status Board',
            title: 'Complete Asset Accountability',
            detail:
              'Track Ready in Godown, Booked (Token Received), On Truck, Installed at Factory, or Under Repair in real time.',
            accent: 'emerald',
          },
          {
            label: '3. Low-Stock Alerts',
            title: 'Automated Spare Parts Warnings',
            detail:
              'Tracks blades, nozzles, belts, and filters — triggers a low-stock alert automatically with 1-click +5 restocking.',
            accent: 'blue',
          },
        ]}
      />

      {lowStockParts.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/35 bg-rose-500/10 px-4 py-3.5 text-sm text-rose-100">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 shrink-0 text-rose-400" />
            <span>
              <strong className="text-rose-300">Automatic Low-Stock Alert:</strong>{' '}
              {lowStockParts.length} spare part(s) are running below reorder threshold (
              {lowStockParts.map((p) => p.name.split('(')[0].trim()).join(', ')}).
            </span>
          </div>
          <button
            onClick={() => setTab('parts')}
            className="rounded-xl bg-rose-500 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-rose-400"
          >
            Restock Spare Parts →
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab('machines')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'machines'
                ? 'btn-gold'
                : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
            }`}
          >
            <Package className="h-4 w-4" />
            Machine Status Board ({state.machines.length})
          </button>
          <button
            onClick={() => setTab('parts')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'parts'
                ? 'btn-gold'
                : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
            }`}
          >
            <Wrench className="h-4 w-4" />
            Spare Parts Inventory ({state.spareParts.length})
            {lowStockParts.length > 0 && (
              <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-extrabold text-white">
                {lowStockParts.length} Low
              </span>
            )}
          </button>
        </div>
        {tab !== 'machines' && (
          <button
            onClick={() => setTab('machines')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-bold text-slate-200 hover:bg-amber-400 hover:text-slate-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Machine Board
          </button>
        )}
      </div>

      {/* TAB 1: Machines */}
      {tab === 'machines' && (
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setStatusFilter('All')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  statusFilter === 'All'
                    ? 'btn-gold'
                    : 'bg-white/[0.05] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
                }`}
              >
                All ({state.machines.length})
              </button>
              {MACHINE_STATUSES.map((st) => {
                const count = state.machines.filter((m) => m.status === st).length;
                return (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      statusFilter === st
                        ? 'btn-gold'
                        : 'bg-white/[0.05] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
                    }`}
                  >
                    {st} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Sticker ID, Model, Buyer..."
                className="dubai-input w-full rounded-xl py-2 pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredMachines.map((m) => {
              const warranty = getWarrantyRemaining(m.warrantyExpiryDate);
              return (
                <div
                  key={m.id}
                  className="dubai-card flex flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-amber-400/45"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${
                          STATUS_STYLE[m.status]
                        }`}
                      >
                        {m.status}
                      </span>
                      <button
                        onClick={() => setScannedMachine(m)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400/15 px-3 py-1.5 text-xs font-extrabold text-amber-300 ring-1 ring-amber-400/35 transition hover:bg-amber-400 hover:text-slate-950"
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        Scan QR
                      </button>
                    </div>

                    <div className="mt-3.5 flex items-center gap-3.5">
                      <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#070b15] p-1.5 ring-1 ring-white/10">
                        <MachineIllustration
                          category={m.category}
                          modelName={m.modelName}
                          className="h-14 w-18"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-mono-code text-xs font-extrabold text-amber-300">
                          {m.serialNumber}
                        </div>
                        <h3 className="font-display text-base font-extrabold leading-snug text-white">
                          {m.modelName}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {m.originCountry} • Container {m.containerNo}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3.5 rounded-xl bg-white/[0.04] p-3 text-xs text-slate-300 ring-1 ring-white/10">
                      <div>
                        Location: <strong className="text-white">{m.godownLocation}</strong>
                      </div>
                      {m.customerName && (
                        <div className="mt-1">
                          Buyer: <strong className="text-amber-200">{m.customerName}</strong>
                        </div>
                      )}
                      {m.warrantyExpiryDate && (
                        <div className="mt-1">
                          Warranty:{' '}
                          <strong
                            className={warranty.isActive ? 'text-emerald-400' : 'text-rose-400'}
                          >
                            {warranty.isActive
                              ? `${warranty.daysLeft} days left (ends ${m.warrantyExpiryDate})`
                              : `Expired (${m.warrantyExpiryDate})`}
                          </strong>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs tabular-nums">
                      {profile.canSeeLandedCost ? (
                        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                          <span className="text-[10px] font-bold uppercase text-slate-400">
                            Real Landed Cost
                          </span>
                          <div className="mt-0.5 font-extrabold text-emerald-400">
                            {formatLakhCrore(m.landedCostPkr)}
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-2.5 text-amber-300">
                          <Lock className="h-3.5 w-3.5 shrink-0" />
                          <span className="text-[11px] font-bold">Cost Hidden</span>
                        </div>
                      )}

                      {currentRole !== 'importer' && currentRole !== 'technician' ? (
                        <div className="rounded-xl border border-sky-400/25 bg-sky-500/10 p-2.5">
                          <span className="text-[10px] font-bold uppercase text-sky-300">
                            Selling Rate
                          </span>
                          <div className="mt-0.5 font-extrabold text-white">
                            {formatLakhCrore(m.sellingPricePkr)}
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-slate-400">
                          <Lock className="h-3.5 w-3.5 shrink-0" />
                          <span className="text-[11px] font-bold">Rate Locked</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {(currentRole === 'owner' || currentRole === 'godown') && (
                    <div className="mt-4 border-t border-white/10 pt-3">
                      <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                        Update Machine Status
                      </label>
                      <select
                        value={m.status}
                        onChange={(e) =>
                          updateMachineStatus(m.id, e.target.value as MachineStatus)
                        }
                        className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-xs font-bold"
                      >
                        {MACHINE_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: Spare Parts */}
      {tab === 'parts' && (
        <div className="dubai-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.03] text-xs font-extrabold uppercase text-amber-300/80">
                <tr>
                  <th className="px-4 py-3.5">Part Name &amp; SKU</th>
                  <th className="px-4 py-3.5">Compatible Machine</th>
                  <th className="px-4 py-3.5">Shelf</th>
                  <th className="px-4 py-3.5 text-right">Unit Price</th>
                  <th className="px-4 py-3.5 text-center">Stock Count</th>
                  <th className="px-4 py-3.5 text-center">Quick Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {state.spareParts.map((part) => {
                  const isLow = part.quantity <= part.minStockAlert;
                  return (
                    <tr
                      key={part.id}
                      className={isLow ? 'bg-rose-500/10' : 'hover:bg-white/[0.03]'}
                    >
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-white">{part.name}</div>
                        <div className="font-mono-code text-xs text-slate-400">
                          {part.sku} • {part.category}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-300">{part.compatibleWith}</td>
                      <td className="px-4 py-3.5 text-xs font-bold text-amber-200">
                        {part.shelfLocation}
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-white tabular-nums">
                        {formatPKR(part.unitPricePkr)}
                      </td>
                      <td className="px-4 py-3.5 text-center tabular-nums">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                            isLow
                              ? 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/40'
                              : 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30'
                          }`}
                        >
                          {isLow && <AlertTriangle className="h-3.5 w-3.5" />}
                          {part.quantity} pcs
                        </span>
                        <div className="mt-0.5 text-[10px] text-slate-400">
                          Alert at ≤ {part.minStockAlert}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => adjustSparePartStock(part.id, -1)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-white hover:bg-white/15"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => adjustSparePartStock(part.id, 1)}
                            className="btn-gold flex h-8 w-8 items-center justify-center rounded-lg"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                          {isLow && (
                            <button
                              onClick={() => {
                                adjustSparePartStock(part.id, 5);
                                notify(`Restocked +5 units of ${part.name}`);
                              }}
                              className="rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-emerald-400"
                            >
                              +5 Restock
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* QR Scan Modal (White Printable Sticker Preview inside Dark Luxury Modal) */}
      {scannedMachine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-amber-400/30 bg-[#0d1425] p-6 text-white shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ScanLine className="h-5 w-5 text-amber-400" />
                <h3 className="font-display text-base font-extrabold">
                  Mobile QR Sticker Scan Result
                </h3>
              </div>
              <button onClick={() => setScannedMachine(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-4 text-slate-900">
              <div className="flex items-center gap-4">
                <QRCodeBox value={scannedMachine.serialNumber} size={96} />
                <div className="min-w-0">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700">
                    {state.company.name}
                  </div>
                  <div className="font-mono-code mt-0.5 text-base font-extrabold text-slate-900">
                    {scannedMachine.serialNumber}
                  </div>
                  <div className="mt-1 text-xs font-bold text-slate-700">
                    {scannedMachine.modelName}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    Container: <strong>{scannedMachine.containerNo}</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between border-b border-white/10 py-1.5">
                <span className="text-slate-400">Current Status</span>
                <span className="font-bold text-white">{scannedMachine.status}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 py-1.5">
                <span className="text-slate-400">Godown Shelf / Location</span>
                <span className="font-bold text-white">{scannedMachine.godownLocation}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 py-1.5">
                <span className="text-slate-400">Real Landed Cost</span>
                {profile.canSeeLandedCost ? (
                  <span className="font-extrabold text-emerald-400 tabular-nums">
                    {formatPKR(scannedMachine.landedCostPkr)} (
                    {formatLakhCrore(scannedMachine.landedCostPkr)})
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                    <Lock className="h-3.5 w-3.5" /> Locked for {profile.title}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Sticker
              </button>
              <button
                onClick={() => setScannedMachine(null)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-white/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Machine Modal */}
      {showAddMachine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleAddMachine}
            className="w-full max-w-lg rounded-3xl border border-amber-400/25 bg-[#0d1425] p-6 text-white shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">
                Receive Machine &amp; Generate QR Sticker
              </h3>
              <button type="button" onClick={() => setShowAddMachine(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-300">Machine Model Name</label>
                <input
                  required
                  value={newMachine.modelName}
                  onChange={(e) => setNewMachine({ ...newMachine, modelName: e.target.value })}
                  placeholder="e.g. CNC Router 1325 Wood/Metal"
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Origin Country</label>
                <input
                  value={newMachine.originCountry}
                  onChange={(e) => setNewMachine({ ...newMachine, originCountry: e.target.value })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Container ID</label>
                <input
                  value={newMachine.containerNo}
                  onChange={(e) => setNewMachine({ ...newMachine, containerNo: e.target.value })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-300">Godown Shelf / Bay</label>
                <input
                  value={newMachine.godownLocation}
                  onChange={(e) => setNewMachine({ ...newMachine, godownLocation: e.target.value })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              {profile.canSeeLandedCost && (
                <div>
                  <label className="text-xs font-bold text-slate-300">Real Landed Cost (PKR)</label>
                  <input
                    type="number"
                    value={newMachine.landedCostPkr}
                    onChange={(e) =>
                      setNewMachine({ ...newMachine, landedCostPkr: Number(e.target.value) })
                    }
                    className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              )}
              <div>
                <label className="text-xs font-bold text-slate-300">Selling Rate (PKR)</label>
                <input
                  type="number"
                  value={newMachine.sellingPricePkr}
                  onChange={(e) =>
                    setNewMachine({ ...newMachine, sellingPricePkr: Number(e.target.value) })
                  }
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddMachine(false)}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-400 hover:bg-white/10"
              >
                Cancel
              </button>
              <button type="submit" className="btn-gold rounded-xl px-5 py-2 text-sm font-extrabold">
                Generate QR &amp; Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Spare Part Modal */}
      {showAddPart && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleAddPart}
            className="w-full max-w-md rounded-3xl border border-amber-400/25 bg-[#0d1425] p-6 text-white shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">Add Spare Part</h3>
              <button type="button" onClick={() => setShowAddPart(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-300">Part Name</label>
                <input
                  required
                  value={newPart.name}
                  onChange={(e) => setNewPart({ ...newPart, name: e.target.value })}
                  placeholder="e.g. V-Belt Heavy Duty B-64"
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300">Initial Quantity</label>
                  <input
                    type="number"
                    min={0}
                    value={newPart.quantity}
                    onChange={(e) => setNewPart({ ...newPart, quantity: Number(e.target.value) })}
                    className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-300">Low-Stock Alert At</label>
                  <input
                    type="number"
                    min={1}
                    value={newPart.minStockAlert}
                    onChange={(e) =>
                      setNewPart({ ...newPart, minStockAlert: Number(e.target.value) })
                    }
                    className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Shelf Location</label>
                <input
                  value={newPart.shelfLocation}
                  onChange={(e) => setNewPart({ ...newPart, shelfLocation: e.target.value })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddPart(false)}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-400 hover:bg-white/10"
              >
                Cancel
              </button>
              <button type="submit" className="btn-gold rounded-xl px-5 py-2 text-sm font-extrabold">
                Add Part
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
