import React from 'react';

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = 'center',
}: SectionHeaderProps) {
  const alignCls = align === 'center' ? 'text-center mx-auto' : 'text-left';
  return (
    <div className={`max-w-2xl mb-12 md:mb-16 ${alignCls}`}>
      {eyebrow && (
        <span className="font-editorial text-sm md:text-base italic tracking-widest uppercase text-gold-dark block mb-2">
          {eyebrow}
        </span>
      )}
      <h2 className="font-serif text-3xl md:text-4xl lg:text-[2.75rem] font-semibold text-charcoal leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-base text-muted leading-relaxed">{subtitle}</p>
      )}
      <div
        className={`mt-5 h-px w-16 bg-gold/70 ${
          align === 'center' ? 'mx-auto' : ''
        }`}
      />
    </div>
  );
}
