import React from 'react';

type BadgeTone = 'gold' | 'burgundy' | 'sage' | 'lavender' | 'charcoal' | 'neutral';

const TONE_MAP: Record<BadgeTone, string> = {
  burgundy: 'bg-burgundy/10 text-burgundy border-burgundy/25',
  gold: 'bg-cream text-burgundy border-taupe/60',
  sage: 'bg-sage/15 text-charcoal border-sage/40',
  lavender: 'bg-bluegrey/25 text-charcoal border-bluegrey/60',
  charcoal: 'bg-charcoal text-ivory border-charcoal',
  neutral: 'bg-cream text-muted border-hairline',
};

export function Badge({
  tone = 'burgundy',
  className = '',
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium tracking-wider uppercase ${TONE_MAP[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
