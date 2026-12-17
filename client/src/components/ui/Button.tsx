import React from 'react';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'ivory';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    'bg-burgundy text-ivory hover:bg-burgundy-dark border border-burgundy shadow-sm',
  secondary:
    'bg-charcoal text-ivory hover:bg-charcoal/90 border border-charcoal shadow-sm',
  ivory:
    'bg-ivory text-burgundy hover:bg-cream border border-ivory shadow-sm',
  outline:
    'bg-transparent text-charcoal border border-taupe hover:border-burgundy hover:bg-cream/80',
  ghost:
    'bg-transparent text-charcoal hover:bg-cream border border-transparent',
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-6 py-3 text-sm',
  lg: 'px-8 py-3.5 text-sm',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`group inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-wide transition-all duration-200 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-burgundy/40 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}
