import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Eraser,
  PenTool,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Timer,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatPKR, getWarrantyRemaining } from '../utils/format';
import { TicketStatus } from '../types';
import { PageHeaderBanner } from '../components/PageHeaderBanner';

export const ServiceWarrantyPage: React.FC = () => {
  const { state, completeSetupSignOff, addRepairTicket, updateTicketStatus } = useApp();
  const [tab, setTab] = useState<'setup' | 'warranty' | 'repairs'>('setup');
  const [showTicketModal, setShowTicketModal] = useState(false);

  const candidateMachines = state.machines.filter(
    (m) =>
      m.status === 'On the Way to Customer' ||
      m.status === 'Booked' ||
      m.status === 'Ready in Godown'
  );
  const [selectedMachineId, setSelectedMachineId] = useState(
    candidateMachines[0]?.id ?? state.machines[0]?.id ?? ''
  );
  const [customerName, setCustomerName] = useState('Mian Farooq Ahmed');
  const [companyName, setCompanyName] = useState('Chenab Metal Works');
  const [city, setCity] = useState('Faisalabad');
  const [warrantyMonths, setWarrantyMonths] = useState<12 | 24>(12);
  const [setupNotes, setSetupNotes] = useState(
    'Machine leveled, 3-phase 380V checked, test cut passed smoothly.'
  );
  const [checklist, setChecklist] = useState({
    unpackedAndInspected: true,
    powerWiringChecked: true,
    lubricationCalibrated: true,
    testRunPassed: true,
    operatorTrained: false,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasSignature(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => setIsDrawing(false);

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasSignature(false);
  };

  const checkedCount = Object.values(checklist).filter(Boolean).length;
  const checklistPct = Math.round((checkedCount / 5) * 100);

  const handleSubmitSignOff = (e: React.FormEvent) => {
    e.preventDefault();
    const machine = state.machines.find((m) => m.id === selectedMachineId);
    if (!machine) return;
    const sigUrl = canvasRef.current ? canvasRef.current.toDataURL('image/png') : '';
    completeSetupSignOff({
      machineUnitId: machine.id,
      serialNumber: machine.serialNumber,
      modelName: machine.modelName,
      customerName,
      companyName,
      city,
      technicianName: 'Ustad Tariq Mehmood',
      setupDate: new Date().toISOString().split('T')[0],
      warrantyMonths,
      checklist,
      signatureDataUrl: sigUrl,
      notes: setupNotes,
    });
    clearSignature();
    setTab('warranty');
  };

  const installedMachines = state.machines.filter(
    (m) => m.status === 'Installed at Factory' || m.status === 'Under Repair'
  );
  const [ticketForm, setTicketForm] = useState({
    machineUnitId: installedMachines[0]?.id ?? state.machines[0]?.id ?? '',
    issueDescription: '',
    assignedTechnician: 'Ustad Tariq Mehmood',
    estimatedChargePkr: 15000,
  });

  const ticketMachine = state.machines.find((m) => m.id === ticketForm.machineUnitId);
  const ticketWarranty = getWarrantyRemaining(ticketMachine?.warrantyExpiryDate);

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketMachine || !ticketForm.issueDescription.trim()) return;
    addRepairTicket({
      machineUnitId: ticketMachine.id,
      serialNumber: ticketMachine.serialNumber,
      modelName: ticketMachine.modelName,
      customerName: ticketMachine.customerName ?? 'Factory Buyer',
      companyName: ticketMachine.customerName ?? 'Customer Factory',
      phone: '0300-6112840',
      reportedDate: new Date().toISOString().split('T')[0],
      issueDescription: ticketForm.issueDescription.trim(),
      assignedTechnician: ticketForm.assignedTechnician,
      status: 'Open',
      underWarranty: ticketWarranty.isActive,
      estimatedChargePkr: ticketWarranty.isActive ? 0 : Number(ticketForm.estimatedChargePkr),
    });
    setTicketForm((prev) => ({ ...prev, issueDescription: '' }));
    setShowTicketModal(false);
    setTab('repairs');
  };

  const machinesWithWarranty = state.machines.filter((m) => m.warrantyStartDate);

  return (
    <div>
      <PageHeaderBanner
        partTag="PART 5 • MACHINE SETUP & WARRANTY SERVICE"
        urduSubtitle="Factory Commissioning, Customer Digital Sign-Off & Repair Desk"
        title="Commissioning Sign-Off, Auto Warranty & Repair Tickets"
        description="Equip technicians with a 5-point installation checklist and mobile digital signature pad. The moment the buyer signs, a 1-year or 2-year warranty countdown starts automatically."
        actions={
          <button
            onClick={() => setShowTicketModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-md hover:bg-rose-400"
          >
            <Plus className="h-4 w-4" />
            Log Repair Ticket
          </button>
        }
        keyPoints={[
          {
            label: '1. Digital Sign-Off',
            title: 'Verified Machine Handover',
            detail:
              'Check off unpacking, 3-phase wiring, test run, and operator training, then capture the customer’s signature on screen.',
            accent: 'amber',
          },
          {
            label: '2. Auto Warranty Timer',
            title: 'Linked to Machine QR Sticker',
            detail:
              'Starts a live 12-month or 24-month warranty countdown tied directly to that machine’s unique serial number.',
            accent: 'emerald',
          },
          {
            label: '3. Free vs Paid Auto-Check',
            title: 'Instant Warranty Verification',
            detail:
              'When a breakdown complaint arrives, the system immediately flags whether the repair is FREE (under warranty) or PAID.',
            accent: 'blue',
          },
        ]}
      />

      {/* Tabs */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab('setup')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'setup'
                ? 'btn-gold'
                : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
            }`}
          >
            <ClipboardCheck className="h-4 w-4" />
            Setup Checklist &amp; Customer Sign-Off
          </button>
          <button
            onClick={() => setTab('warranty')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'warranty'
                ? 'btn-gold'
                : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
            }`}
          >
            <Timer className="h-4 w-4" />
            Automatic Warranty Timers ({machinesWithWarranty.length})
          </button>
          <button
            onClick={() => setTab('repairs')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              tab === 'repairs'
                ? 'btn-gold'
                : 'bg-white/[0.04] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
            }`}
          >
            <Wrench className="h-4 w-4" />
            Repair Requests ({state.repairTickets.length})
          </button>
        </div>
        {tab !== 'setup' && (
          <button
            onClick={() => setTab('setup')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-bold text-slate-200 hover:bg-amber-400 hover:text-slate-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Setup Checklist
          </button>
        )}
      </div>

      {/* TAB 1: Setup Checklist & Signature */}
      {tab === 'setup' && (
        <form onSubmit={handleSubmitSignOff} className="grid gap-6 lg:grid-cols-12">
          <div className="dubai-card rounded-2xl p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-extrabold text-white">
                  Technician Commissioning Checklist
                </h2>
                <p className="text-xs text-slate-400">
                  Complete all 5 steps at the buyer&apos;s factory before capturing sign-off
                </p>
              </div>
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-300 ring-1 ring-emerald-400/30 tabular-nums">
                {checkedCount}/5 Complete ({checklistPct}%)
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all"
                style={{ width: `${checklistPct}%` }}
              />
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-300">
                  Machine Sticker Serial Number
                </label>
                <select
                  value={selectedMachineId}
                  onChange={(e) => {
                    const m = state.machines.find((x) => x.id === e.target.value);
                    setSelectedMachineId(e.target.value);
                    if (m?.customerName) setCompanyName(m.customerName);
                  }}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm font-bold"
                >
                  {state.machines.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.serialNumber} — {m.modelName} ({m.status})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Customer Name</label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Factory / Company</label>
                <input
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Factory City</label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300">Warranty Period</label>
                <select
                  value={warrantyMonths}
                  onChange={(e) => setWarrantyMonths(Number(e.target.value) as 12 | 24)}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm font-bold"
                >
                  <option value={12}>1 Year (12 Months) Warranty</option>
                  <option value={24}>2 Years (24 Months) Warranty</option>
                </select>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              {(
                [
                  ['unpackedAndInspected', '1. Machine unpacked, leveled & inspected for transit damage'],
                  ['powerWiringChecked', '2. 3-Phase wiring, earthing & voltage stabilizer verified'],
                  ['lubricationCalibrated', '3. Hydraulic oil / lubrication & alignment calibrated'],
                  ['testRunPassed', '4. Full load test-run completed smoothly in front of buyer'],
                  ['operatorTrained', '5. Customer operator trained on daily use & safety'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm transition ${
                    checklist[key]
                      ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-100'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checklist[key]}
                    onChange={(e) =>
                      setChecklist((prev) => ({ ...prev, [key]: e.target.checked }))
                    }
                    className="h-5 w-5 rounded accent-emerald-500"
                  />
                  <span className="font-semibold">{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="dubai-card-gold flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <PenTool className="h-4 w-4 text-amber-400" />
                  <h3 className="font-display text-base font-extrabold text-white">
                    Customer Digital Signature
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={clearSignature}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-bold text-slate-200 hover:bg-white/20"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  Clear
                </button>
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Ask the factory owner to sign inside the white pad below using finger or mouse.
              </p>

              <div className="mt-3 overflow-hidden rounded-2xl border-2 border-dashed border-amber-400/50 bg-white">
                <canvas
                  ref={canvasRef}
                  width={420}
                  height={200}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                  className="h-48 w-full cursor-crosshair touch-none bg-white"
                />
              </div>
              <div className="mt-1.5 text-[11px] font-semibold text-amber-200">
                {hasSignature
                  ? '✓ Customer signature captured cleanly'
                  : 'Draw signature above to confirm machine is running smoothly'}
              </div>

              <div className="mt-4">
                <label className="text-xs font-bold text-slate-300">Technician Notes</label>
                <textarea
                  rows={3}
                  value={setupNotes}
                  onChange={(e) => setSetupNotes(e.target.value)}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-emerald-400"
            >
              <CheckCircle2 className="h-5 w-5" />
              Complete Sign-Off &amp; Start {warrantyMonths === 24 ? '2-Year' : '1-Year'} Warranty
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: Warranty Timers */}
      {tab === 'warranty' && (
        <div className="grid gap-4 md:grid-cols-2">
          {machinesWithWarranty.map((m) => {
            const w = getWarrantyRemaining(m.warrantyExpiryDate);
            return (
              <div key={m.id} className="dubai-card rounded-2xl p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono-code rounded-md bg-amber-400/15 px-2.5 py-0.5 text-xs font-extrabold text-amber-300 ring-1 ring-amber-400/30">
                      {m.serialNumber}
                    </span>
                    <h3 className="font-display mt-2 text-base font-extrabold text-white">
                      {m.modelName}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Customer: <strong className="text-slate-200">{m.customerName}</strong>
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                      w.isActive
                        ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/35'
                        : 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/35'
                    }`}
                  >
                    {w.isActive ? (
                      <ShieldCheck className="h-3.5 w-3.5" />
                    ) : (
                      <ShieldAlert className="h-3.5 w-3.5" />
                    )}
                    {w.isActive ? 'ACTIVE WARRANTY' : 'EXPIRED'}
                  </span>
                </div>

                <div className="mt-4 rounded-xl bg-white/[0.04] p-4 text-xs ring-1 ring-white/10 tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Setup Sign-Off Date:</span>
                    <strong className="text-white">{m.warrantyStartDate}</strong>
                  </div>
                  <div className="mt-1 flex justify-between">
                    <span className="text-slate-400">Warranty Ends On:</span>
                    <strong className="text-white">{m.warrantyExpiryDate}</strong>
                  </div>
                  <div className="mt-3">
                    <div className="mb-1.5 flex justify-between font-extrabold">
                      <span className={w.isActive ? 'text-emerald-400' : 'text-rose-400'}>
                        {w.isActive ? `${w.daysLeft} Days Remaining` : 'Warranty Period Finished'}
                      </span>
                      <span className="text-slate-400">{m.warrantyMonths ?? 12} Months Plan</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full ${
                          w.isActive ? 'bg-emerald-400' : 'bg-rose-500'
                        }`}
                        style={{ width: `${w.isActive ? Math.max(8, w.percentRemaining) : 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: Repair Tickets */}
      {tab === 'repairs' && (
        <div className="space-y-4">
          {state.repairTickets.map((tkt) => (
            <div key={tkt.id} className="dubai-card rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-code rounded-md bg-white/10 px-2.5 py-0.5 text-xs font-extrabold text-white">
                      {tkt.ticketNo}
                    </span>
                    <span className="font-mono-code rounded-md bg-amber-400/15 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                      {tkt.serialNumber}
                    </span>
                    {tkt.underWarranty ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-0.5 text-xs font-extrabold text-emerald-300 ring-1 ring-emerald-400/35">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        FREE — Under Warranty
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-3 py-0.5 text-xs font-extrabold text-amber-300 ring-1 ring-amber-400/35">
                        <AlertCircle className="h-3.5 w-3.5" />
                        PAID Repair ({formatPKR(tkt.estimatedChargePkr)})
                      </span>
                    )}
                  </div>

                  <h3 className="font-display mt-2 text-base font-extrabold text-white">
                    {tkt.modelName} — {tkt.companyName}
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">{tkt.issueDescription}</p>
                  <p className="mt-1.5 text-xs text-slate-400">
                    Assigned Mechanic:{' '}
                    <strong className="text-white">{tkt.assignedTechnician}</strong> • Reported:{' '}
                    {tkt.reportedDate} • Phone: {tkt.phone}
                  </p>
                </div>

                <div>
                  <select
                    value={tkt.status}
                    onChange={(e) => updateTicketStatus(tkt.id, e.target.value as TicketStatus)}
                    className="dubai-input rounded-xl px-3 py-2 text-xs font-extrabold"
                  >
                    <option value="Open">Open</option>
                    <option value="Technician Dispatched">Technician Dispatched</option>
                    <option value="Resolved">Resolved (Fixed)</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Repair Ticket Modal */}
      {showTicketModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreateTicket}
            className="w-full max-w-lg rounded-3xl border border-amber-400/25 bg-[#0d1425] p-6 text-white shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold">Log Breakdown / Repair Ticket</h3>
              <button type="button" onClick={() => setShowTicketModal(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-300">
                  Select Machine by Sticker Number
                </label>
                <select
                  value={ticketForm.machineUnitId}
                  onChange={(e) => setTicketForm({ ...ticketForm, machineUnitId: e.target.value })}
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm font-bold"
                >
                  {state.machines.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.serialNumber} — {m.modelName} ({m.customerName ?? 'Godown'})
                    </option>
                  ))}
                </select>
              </div>

              <div
                className={`rounded-xl p-3 text-xs font-bold ${
                  ticketWarranty.isActive
                    ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30'
                    : 'bg-amber-400/15 text-amber-200 ring-1 ring-amber-400/30'
                }`}
              >
                {ticketWarranty.isActive
                  ? `✓ Auto-Check: Warranty is ACTIVE (${ticketWarranty.daysLeft} days left). This repair is FREE.`
                  : '⚠ Auto-Check: Warranty is Expired or Not Active. Customer will be billed.'}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300">Fault / Breakdown Details</label>
                <textarea
                  required
                  rows={3}
                  value={ticketForm.issueDescription}
                  onChange={(e) =>
                    setTicketForm({ ...ticketForm, issueDescription: e.target.value })
                  }
                  placeholder="Describe the issue reported by the customer..."
                  className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300">Assign Mechanic</label>
                  <select
                    value={ticketForm.assignedTechnician}
                    onChange={(e) =>
                      setTicketForm({ ...ticketForm, assignedTechnician: e.target.value })
                    }
                    className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                  >
                    <option value="Ustad Tariq Mehmood">Ustad Tariq Mehmood</option>
                    <option value="Bilal Ahmed (Service)">Bilal Ahmed (Service)</option>
                    <option value="Kashif Electrician">Kashif Electrician</option>
                  </select>
                </div>
                {!ticketWarranty.isActive && (
                  <div>
                    <label className="text-xs font-bold text-slate-300">
                      Estimated Paid Fee (PKR)
                    </label>
                    <input
                      type="number"
                      value={ticketForm.estimatedChargePkr}
                      onChange={(e) =>
                        setTicketForm({
                          ...ticketForm,
                          estimatedChargePkr: Number(e.target.value),
                        })
                      }
                      className="dubai-input mt-1 w-full rounded-xl px-3 py-2 text-sm tabular-nums"
                    />
                  </div>
                )}
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowTicketModal(false)}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-400 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-rose-500 px-5 py-2 text-sm font-extrabold text-white hover:bg-rose-400"
              >
                Create Complaint Ticket
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
