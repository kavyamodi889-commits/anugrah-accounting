import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  tone?: 'white' | 'ivory' | 'beige';
}

const TONE_CLASSES = {
  white: 'bg-white',
  ivory: 'bg-ivory',
  beige: 'bg-beige',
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
      className={`rounded-2xl border border-hairline p-6 md:p-8 luxury-shadow ${
        hoverable ? 'luxury-shadow-hover' : ''
      } ${TONE_CLASSES[tone]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
