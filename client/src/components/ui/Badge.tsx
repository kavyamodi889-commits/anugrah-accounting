import React from 'react';

type BadgeTone = 'gold' | 'sage' | 'lavender' | 'charcoal' | 'neutral';

const TONE_MAP: Record<BadgeTone, string> = {
  gold: 'bg-champagne/80 text-charcoal border-gold/40',
  sage: 'bg-sage/15 text-charcoal border-sage/40',
  lavender: 'bg-lavender/20 text-charcoal border-lavender/40',
  charcoal: 'bg-charcoal text-ivory border-charcoal',
  neutral: 'bg-beige text-muted border-hairline',
};

export function Badge({
  tone = 'gold',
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
