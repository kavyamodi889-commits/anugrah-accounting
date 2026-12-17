import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export function BrandLogo({ size = 'md', showTagline = true }: BrandLogoProps) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const titleSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconSize} flex items-center justify-center rounded-xl border border-gold/40 bg-gradient-to-br from-champagne via-ivory to-white shadow-sm`}
      >
        <svg viewBox="0 0 36 36" className="h-6 w-6 text-gold-dark" fill="none">
          <path
            d="M18 4L30 28H24.5L18 14.5L11.5 28H6L18 4Z"
            fill="currentColor"
          />
          <path
            d="M12.5 22.5H23.5"
            stroke="#29252D"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="18" cy="9" r="1.5" fill="#29252D" />
        </svg>
      </div>
      <div className="leading-tight">
        <span className={`block font-serif font-semibold tracking-wider text-charcoal ${titleSize}`}>
          ANUGRAH
        </span>
        {showTagline && (
          <span className="block text-[10px] font-medium uppercase tracking-[0.22em] text-muted">
            Accounting Service
          </span>
        )}
      </div>
    </div>
  );
}
