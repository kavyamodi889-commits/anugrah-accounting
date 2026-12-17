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
    <div className={`max-w-2xl mb-12 md:mb-14 ${alignCls}`}>
      {eyebrow && (
        <span className="font-editorial text-base italic text-gold-dark block mb-2">
          {eyebrow}
        </span>
      )}
      <h2 className="font-serif text-3xl md:text-4xl lg:text-[2.65rem] font-semibold text-charcoal leading-[1.15]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-base text-muted leading-relaxed max-w-[65ch] mx-auto">
          {subtitle}
        </p>
      )}
    </div>
  );
}
