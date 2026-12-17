import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  tone?: 'white' | 'ivory' | 'beige' | 'burgundy';
}

const TONE_CLASSES = {
  white: 'bg-white text-charcoal',
  ivory: 'bg-ivory text-charcoal',
  beige: 'bg-cream text-charcoal',
  burgundy: 'bg-burgundy text-ivory ring-burgundy',
};

export function Card({
  hoverable = false,
  tone = 'white',
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-3xl ring-1 ring-inset ring-hairline p-7 md:p-9 ${
        hoverable
          ? 'transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:ring-burgundy/35 hover:shadow-[0_18px_40px_-14px_rgba(37,39,42,0.09)]'
          : 'shadow-[0_4px_20px_-6px_rgba(37,39,42,0.04)]'
      } ${TONE_CLASSES[tone]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
