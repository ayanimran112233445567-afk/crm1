import React from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { ROLE_PROFILES } from '../data/roles';
import { useApp } from '../context/AppContext';

export const PrivacyLockBanner: React.FC = () => {
  const { currentRole } = useApp();
  const profile = ROLE_PROFILES[currentRole];

  if (currentRole === 'owner') {
    return null;
  }

  return (
    <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/30">
          <Lock className="h-4 w-4" />
        </div>
        <div>
          <span className="font-extrabold text-amber-300">
            Privacy Lock Active ({profile.title} — {profile.localTitle}):
          </span>{' '}
          <span className="text-amber-100/90">{profile.privacyNote}</span>
        </div>
      </div>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
        <ShieldCheck className="h-3.5 w-3.5" />
        Firestore Rules Protected
      </span>
    </div>
  );
};
