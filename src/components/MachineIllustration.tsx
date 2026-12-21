import React from 'react';

interface Props {
  category?: string;
  modelName?: string;
  className?: string;
}

/**
 * Clean, bespoke industrial vector illustrations for Pakistani machinery categories.
 */
export const MachineIllustration: React.FC<Props> = ({
  category = '',
  modelName = '',
  className = 'h-16 w-20',
}) => {
  const key = `${category} ${modelName}`.toLowerCase();

  if (key.includes('laser')) {
    return (
      <svg viewBox="0 0 96 72" fill="none" className={className} aria-hidden="true">
        <rect x="6" y="42" width="84" height="20" rx="4" fill="#1E293B" />
        <rect x="10" y="46" width="76" height="6" rx="2" fill="#334155" />
        <rect x="14" y="14" width="68" height="28" rx="5" fill="#0F172A" stroke="#3B82F6" strokeWidth="2" />
        <rect x="20" y="20" width="44" height="16" rx="2" fill="#1E3A8A" fillOpacity="0.45" />
        <rect x="38" y="12" width="8" height="18" rx="2" fill="#E2E8F0" />
        <line x1="42" y1="30" x2="42" y2="41" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="42" cy="41" r="3" fill="#FBBF24" />
        <rect x="70" y="20" width="8" height="14" rx="2" fill="#0EA5E9" />
        <circle cx="18" cy="56" r="2" fill="#10B981" />
        <circle cx="25" cy="56" r="2" fill="#F59E0B" />
      </svg>
    );
  }

  if (key.includes('press') || key.includes('brake') || key.includes('sheet')) {
    return (
      <svg viewBox="0 0 96 72" fill="none" className={className} aria-hidden="true">
        <rect x="12" y="10" width="72" height="52" rx="5" fill="#0F172A" />
        <rect x="18" y="15" width="60" height="14" rx="3" fill="#1D4ED8" />
        <rect x="26" y="29" width="44" height="8" rx="1.5" fill="#94A3B8" />
        <path d="M22 45H74L70 53H26L22 45Z" fill="#334155" />
        <rect x="32" y="42" width="32" height="3" fill="#F59E0B" />
        <rect x="74" y="22" width="12" height="16" rx="2" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.5" />
        <rect x="14" y="56" width="14" height="6" rx="1" fill="#475569" />
        <rect x="68" y="56" width="14" height="6" rx="1" fill="#475569" />
      </svg>
    );
  }

  if (key.includes('pack')) {
    return (
      <svg viewBox="0 0 96 72" fill="none" className={className} aria-hidden="true">
        <path d="M30 10H66L58 24H38L30 10Z" fill="#94A3B8" />
        <rect x="24" y="24" width="48" height="36" rx="4" fill="#0F172A" stroke="#475569" strokeWidth="1.5" />
        <rect x="32" y="30" width="20" height="18" rx="2" fill="#1E293B" stroke="#10B981" strokeWidth="1.5" />
        <rect x="56" y="30" width="10" height="10" rx="2" fill="#38BDF8" />
        <rect x="8" y="50" width="80" height="7" rx="3.5" fill="#334155" />
        <rect x="16" y="42" width="10" height="8" rx="1.5" fill="#F59E0B" />
        <rect x="70" y="42" width="10" height="8" rx="1.5" fill="#F59E0B" />
      </svg>
    );
  }

  if (key.includes('mold') || key.includes('injection') || key.includes('plastic')) {
    return (
      <svg viewBox="0 0 96 72" fill="none" className={className} aria-hidden="true">
        <rect x="8" y="46" width="80" height="16" rx="4" fill="#0F172A" />
        <rect x="14" y="24" width="34" height="22" rx="3" fill="#1E293B" stroke="#64748B" strokeWidth="1.5" />
        <rect x="20" y="29" width="10" height="12" rx="1" fill="#3B82F6" />
        <rect x="32" y="29" width="10" height="12" rx="1" fill="#3B82F6" />
        <rect x="48" y="31" width="34" height="10" rx="2" fill="#475569" />
        <path d="M62 12H78L73 31H67L62 12Z" fill="#CBD5E1" />
        <circle cx="22" cy="54" r="3" fill="#10B981" />
        <rect x="32" y="51" width="24" height="6" rx="2" fill="#1E3A8A" />
      </svg>
    );
  }

  if (key.includes('compressor') || key.includes('air')) {
    return (
      <svg viewBox="0 0 96 72" fill="none" className={className} aria-hidden="true">
        <rect x="10" y="38" width="76" height="22" rx="11" fill="#1D4ED8" />
        <rect x="18" y="44" width="60" height="5" rx="2.5" fill="#60A5FA" fillOpacity="0.4" />
        <rect x="22" y="14" width="44" height="24" rx="4" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
        <rect x="28" y="20" width="18" height="12" rx="2" fill="#1E293B" />
        <circle cx="56" cy="26" r="5" fill="#F8FAFC" stroke="#F59E0B" strokeWidth="2" />
        <line x1="56" y1="26" x2="59" y2="23" stroke="#E11D48" strokeWidth="1.8" strokeLinecap="round" />
        <rect x="22" y="60" width="10" height="4" rx="1" fill="#0F172A" />
        <rect x="64" y="60" width="10" height="4" rx="1" fill="#0F172A" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 96 72" fill="none" className={className} aria-hidden="true">
      <rect x="10" y="16" width="76" height="44" rx="6" fill="#0F172A" />
      <rect x="18" y="24" width="38" height="24" rx="3" fill="#1E293B" stroke="#3B82F6" strokeWidth="1.5" />
      <circle cx="37" cy="36" r="8" stroke="#F59E0B" strokeWidth="2.5" />
      <circle cx="37" cy="36" r="3" fill="#F59E0B" />
      <rect x="62" y="24" width="16" height="14" rx="2" fill="#0EA5E9" fillOpacity="0.8" />
      <rect x="62" y="42" width="16" height="6" rx="2" fill="#10B981" />
    </svg>
  );
};
