import React, { useState } from 'react';
import { Building2, Check, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const CompanySettingsModal: React.FC<Props> = ({ open, onClose }) => {
  const { state, updateCompanyProfile } = useApp();
  const [form, setForm] = useState(state.company);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    updateCompanyProfile({
      ...form,
      name: form.name.trim(),
      shortBrand: form.shortBrand.trim() || form.name.trim().split(' ')[0].toUpperCase(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="dubai-card w-full max-w-lg rounded-3xl p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/20 text-amber-400 ring-1 ring-amber-400/35">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-extrabold text-white">
                White-Label Company Branding
              </h3>
              <p className="text-xs text-slate-400">
                Updates sidebar, headers, Rate Sheets, QR Stickers &amp; Payment Receipts live
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-200">
          <span className="inline-flex items-center gap-1.5 font-bold text-amber-300">
            <Sparkles className="h-3.5 w-3.5" /> Ready-to-Sell White-Label Mode:
          </span>{' '}
          Demo this platform to any machinery buyer by entering their company name below — every
          screen and printable invoice rebrands instantly.
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-slate-300">Full Legal Company Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm font-bold"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-300">Sidebar Short Brand</label>
            <input
              required
              value={form.shortBrand}
              onChange={(e) => setForm({ ...form, shortBrand: e.target.value })}
              placeholder="e.g. AL-REHMAN"
              className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm font-bold"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-300">Operations Hub Tagline</label>
            <input
              value={form.hubSubtitle}
              onChange={(e) => setForm({ ...form, hubSubtitle: e.target.value })}
              placeholder="e.g. Dubai • Pakistan Machinery"
              className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-slate-300">Warehouse &amp; Showroom Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-300">Official Phone / WhatsApp</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-300">NTN / Tax Registration #</label>
            <input
              value={form.ntnNumber}
              onChange={(e) => setForm({ ...form, ntnNumber: e.target.value })}
              className="dubai-input mt-1 w-full rounded-xl px-3 py-2.5 text-sm font-mono-code"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-400 hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-sm font-extrabold"
          >
            <Check className="h-4 w-4" />
            Apply Branding Live
          </button>
        </div>
      </form>
    </div>
  );
};
