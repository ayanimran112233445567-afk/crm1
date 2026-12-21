import React from 'react';
import {
  CheckCircle2,
  Cloud,
  Database,
  Download,
  RefreshCw,
  RotateCcw,
  Shield,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isFirebaseConfigured } from '../lib/firebase';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const FirebaseConfigModal: React.FC<Props> = ({ open, onClose }) => {
  const { state, triggerCloudBackup, resetDemoData } = useApp();

  if (!open) return null;

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alrehman-ops-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div className="w-full max-w-xl rounded-3xl border border-amber-400/25 bg-[#0d1425] text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30">
              <Cloud className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-extrabold text-white">
                Cloud Sync, Firebase &amp; Daily Auto-Backup
              </h3>
              <p className="text-xs text-slate-400">
                Last verified backup: <strong className="text-emerald-400">{state.lastBackupAt}</strong>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6 text-sm">
          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-4 text-emerald-100">
            <div className="flex items-center gap-2 font-bold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              {isFirebaseConfigured
                ? 'Live Firebase Cloud Connected (Auth + Firestore + Storage)'
                : 'Interactive Executive Prototype Mode (Firebase SDK Pre-Wired)'}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/80">
              {isFirebaseConfigured
                ? 'All machinery records, supplier orders, and daily ledgers sync live to your Cloud Firestore database.'
                : 'All edits save automatically right now with zero setup. To connect your live Firebase cloud project, copy .env.example to .env.local and add your Firebase Web App keys.'}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center gap-2 font-bold text-white">
                <Database className="h-4 w-4 text-amber-300" />
                16 Firestore Collections
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Suppliers, POs, Shipments, Document Vault, Machines, MachineCosts, Spare Parts,
                Sales Deals, Setup Sign-Offs, Repair Tickets &amp; Daily Ledger.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center gap-2 font-bold text-white">
                <Shield className="h-4 w-4 text-emerald-400" />
                5-Role Security Rules
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Production <code className="font-mono-code text-amber-300">firestore.rules</code>{' '}
                enforcing strict Cost Privacy Lock across all 5 staff logins.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={triggerCloudBackup}
                className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Run Cloud Backup Now
              </button>
              <button
                onClick={handleDownloadBackup}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-bold text-slate-200 hover:bg-white/10"
              >
                <Download className="h-3.5 w-3.5" />
                Download JSON Backup
              </button>
            </div>

            <button
              onClick={() => {
                resetDemoData();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-rose-400 hover:bg-rose-500/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Sample Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
