import React, { useId } from 'react';

interface DctcLogoProps {
  logoUrl?: string | null;
  shortName?: string;
  companyName?: string;
  variant?: 'light' | 'dark';
  layout?: 'horizontal' | 'stacked';
  showWordmark?: boolean;
  className?: string;
}

export const DctcLogo: React.FC<DctcLogoProps> = ({
  logoUrl,
  shortName = 'DCTC',
  companyName = 'Dhaka Capital Trading Contracting',
  variant = 'light',
  layout = 'horizontal',
  showWordmark = true,
  className = '',
}) => {
  const isDark = variant === 'dark';
  const uid = useId().replace(/:/g, '');
  const goldGradId = `dctc-gold-${uid}`;
  const barGradId = `dctc-bar-${uid}`;
  const maskId = `dctc-mask-${uid}`;

  const renderMark = (width: number, height: number) => (
    <svg
      width={width}
      height={height}
      viewBox="0 0 120 96"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id={goldGradId} x1="60" y1="8" x2="60" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={isDark ? '#C27F1B' : '#8A4707'} />
          <stop offset="45%" stopColor={isDark ? '#E3A124' : '#C87E11'} />
          <stop offset="85%" stopColor="#F0B124" />
          <stop offset="100%" stopColor="#F6C545" />
        </linearGradient>
        <linearGradient id={barGradId} x1="10" y1="85" x2="110" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#CE8814" />
          <stop offset="50%" stopColor="#F5C33B" />
          <stop offset="100%" stopColor="#D69217" />
        </linearGradient>
        <mask id={maskId}>
          <rect width="120" height="96" fill="white" />
          {/* Center spire inner pointed arch slot */}
          <path d="M54.5 78V26.5L60 20.5L65.5 26.5V78H54.5Z" fill="black" />
          {/* Inner left tower window dots */}
          <circle cx="41.5" cy="41" r="1.65" fill="black" />
          <circle cx="41.5" cy="48.5" r="1.65" fill="black" />
          <circle cx="41.5" cy="56" r="1.65" fill="black" />
          <circle cx="41.5" cy="63.5" r="1.65" fill="black" />
          <circle cx="41.5" cy="71" r="1.65" fill="black" />
          {/* Inner right tower window dots */}
          <circle cx="78.5" cy="41" r="1.65" fill="black" />
          <circle cx="78.5" cy="48.5" r="1.65" fill="black" />
          <circle cx="78.5" cy="56" r="1.65" fill="black" />
          <circle cx="78.5" cy="63.5" r="1.65" fill="black" />
          <circle cx="78.5" cy="71" r="1.65" fill="black" />
          {/* Mid left tower window dots */}
          <circle cx="29.25" cy="54.5" r="1.5" fill="black" />
          <circle cx="29.25" cy="61.5" r="1.5" fill="black" />
          <circle cx="29.25" cy="68.5" r="1.5" fill="black" />
          {/* Mid right tower window dots */}
          <circle cx="90.75" cy="54.5" r="1.5" fill="black" />
          <circle cx="90.75" cy="61.5" r="1.5" fill="black" />
          <circle cx="90.75" cy="68.5" r="1.5" fill="black" />
          {/* Outer left tower window dots */}
          <circle cx="18.5" cy="64.5" r="1.3" fill="black" />
          <circle cx="18.5" cy="70.5" r="1.3" fill="black" />
          {/* Outer right tower window dots */}
          <circle cx="101.5" cy="64.5" r="1.3" fill="black" />
          <circle cx="101.5" cy="70.5" r="1.3" fill="black" />
        </mask>
      </defs>

      <g mask={`url(#${maskId})`}>
        {/* Center spire */}
        <path d="M49.5 78V24L60 11L70.5 24V78H49.5Z" fill={`url(#${goldGradId})`} />
        {/* Inner left tower (sloping up toward center) */}
        <path d="M36 78V34.5L47 26.5V78H36Z" fill={`url(#${goldGradId})`} />
        {/* Inner right tower (sloping up toward center) */}
        <path d="M73 78V26.5L84 34.5V78H73Z" fill={`url(#${goldGradId})`} />
        {/* Mid left tower (sloping up toward center) */}
        <path d="M24.5 78V50L34 44V78H24.5Z" fill={`url(#${goldGradId})`} />
        {/* Mid right tower (sloping up toward center) */}
        <path d="M86 78V44L95.5 50V78H86Z" fill={`url(#${goldGradId})`} />
        {/* Outer left tower (sloping up toward center) */}
        <path d="M14.5 78V61L22.5 57.5V78H14.5Z" fill={`url(#${goldGradId})`} />
        {/* Outer right tower (sloping up toward center) */}
        <path d="M97.5 78V57.5L105.5 61V78H97.5Z" fill={`url(#${goldGradId})`} />
      </g>

      {/* Center vertical spine inside the pointed arch */}
      <rect x="58.4" y="29" width="3.2" height="49" rx="1.6" fill={`url(#${goldGradId})`} />

      {/* Horizontal rounded gold foundation bar */}
      <rect x="10" y="83" width="100" height="4.6" rx="2.3" fill={`url(#${barGradId})`} />
    </svg>
  );

  if (layout === 'stacked') {
    return (
      <span className={`inline-flex flex-col items-center text-center select-none ${className}`}>
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={`${companyName} logo`}
            className="h-14 w-auto max-w-[180px] object-contain"
            referrerPolicy="no-referrer"
          />
        ) : (
          renderMark(76, 61)
        )}
        {showWordmark && (
          <span className="mt-0.5 flex flex-col items-center leading-none">
            <span
              className={`text-lg font-extrabold tracking-[0.09em] ${
                isDark ? 'text-white' : 'text-[#111827]'
              }`}
            >
              {shortName}
            </span>
            <span
              className={`mt-1 text-[10px] font-bold uppercase tracking-[0.05em] leading-[1.2] ${
                isDark ? 'text-white/90' : 'text-[#111827]'
              }`}
            >
              Dhaka Capital
              <br />
              Trading Contracting
            </span>
          </span>
        )}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 select-none ${className}`}>
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={`${companyName} logo`}
          className="h-10 w-auto max-w-[140px] object-contain"
          referrerPolicy="no-referrer"
        />
      ) : (
        renderMark(46, 37)
      )}
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={`text-[15px] font-extrabold tracking-[0.08em] ${
              isDark ? 'text-white' : 'text-[#111827]'
            }`}
          >
            {shortName}
          </span>
          <span
            className={`mt-0.5 text-[7.5px] font-bold uppercase tracking-[0.04em] leading-[1.15] ${
              isDark ? 'text-white/85' : 'text-[#111827]'
            }`}
          >
            Dhaka Capital
            <br />
            Trading Contracting
          </span>
        </span>
      )}
    </span>
  );
};
