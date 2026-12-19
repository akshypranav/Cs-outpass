import React from 'react';

interface CSAcademyLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showText?: boolean;
}

export const CSAcademyLogo: React.FC<CSAcademyLogoProps> = ({
  size = 'md',
  className = '',
  showText = false
}) => {
  const sizeMap = {
    xs: { box: 'w-7 h-7 rounded-lg', csText: 'text-sm', subText: 'text-[4px]', tracking: 'tracking-wider' },
    sm: { box: 'w-9 h-9 rounded-xl', csText: 'text-lg', subText: 'text-[5.5px]', tracking: 'tracking-[0.18em]' },
    md: { box: 'w-10 h-10 rounded-xl', csText: 'text-xl', subText: 'text-[6px]', tracking: 'tracking-[0.2em]' },
    lg: { box: 'w-14 h-14 rounded-2xl', csText: 'text-3xl', subText: 'text-[8.5px]', tracking: 'tracking-[0.22em]' },
    xl: { box: 'w-20 h-20 rounded-3xl', csText: 'text-4xl', subText: 'text-[11px]', tracking: 'tracking-[0.24em]' },
  };

  const current = sizeMap[size];

  return (
    <div className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
      {/* Icon Squircle matching uploaded CS ACADEMY emblem */}
      <div
        className={`${current.box} bg-white shadow-xs border border-zinc-200/90 flex flex-col items-center justify-center relative overflow-hidden select-none shrink-0 transition-transform`}
        style={{
          boxShadow: '0 2px 6px -1px rgba(0, 0, 0, 0.08), 0 1px 3px -1px rgba(0, 0, 0, 0.04)'
        }}
      >
        {/* Subtle diagonal cast shadow underneath CS */}
        <div
          className="absolute inset-0 pointer-events-none opacity-10"
          style={{
            background: 'linear-gradient(135deg, transparent 40%, rgba(0, 0, 0, 0.35) 65%, transparent 95%)'
          }}
        />

        {/* CS Bold Red Typography */}
        <span
          className={`font-black text-[#D9252A] leading-none ${current.csText} tracking-tight drop-shadow-[0_1.5px_1px_rgba(0,0,0,0.15)]`}
          style={{ fontFamily: "system-ui, -apple-system, 'Plus Jakarta Sans', Outfit, sans-serif" }}
        >
          CS
        </span>

        {/* ACADEMY Charcoal Typography */}
        <span
          className={`font-bold text-[#4A4D52] leading-none uppercase ${current.subText} ${current.tracking} mt-0.5`}
          style={{ fontFamily: "system-ui, -apple-system, 'Plus Jakarta Sans', Outfit, sans-serif" }}
        >
          ACADEMY
        </span>
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className="font-bold text-zinc-900 leading-tight">CS Academy</span>
          <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">Erode Campus</span>
        </div>
      )}
    </div>
  );
};
