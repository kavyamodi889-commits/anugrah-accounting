import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  inverted?: boolean;
}

export function BrandLogo({ size = 'md', showTagline = true, inverted = false }: BrandLogoProps) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const titleSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconSize} flex items-center justify-center rounded-xl ${
          inverted
            ? 'bg-ivory/10 border border-ivory/20 text-rose'
            : 'bg-burgundy text-ivory shadow-sm'
        }`}
      >
        <svg viewBox="0 0 36 36" className="h-5 w-5" fill="none">
          <path d="M18 5L29 28H24L18 15L12 28H7L18 5Z" fill="currentColor" />
          <path
            d="M12.5 22.5H23.5"
            stroke={inverted ? '#F6F2EA' : '#C6AA83'}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <span
          className={`block font-serif font-normal tracking-wide ${titleSize} ${
            inverted ? 'text-ivory' : 'text-charcoal'
          }`}
        >
          Anugrah
        </span>
        {showTagline && (
          <span
            className={`block text-[10px] font-medium uppercase tracking-[0.2em] ${
              inverted ? 'text-taupe' : 'text-muted'
            }`}
          >
            Accounting
          </span>
        )}
      </div>
    </div>
  );
}
