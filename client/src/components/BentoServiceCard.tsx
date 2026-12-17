import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, LucideIcon } from 'lucide-react';

interface BentoServiceCardProps {
  index: number;
  title: string;
  desc: string;
  tag: string;
  slug: string;
  icon: LucideIcon;
  colSpan: string;
  surface: string;
  onApply: () => void;
}

export function BentoServiceCard({
  index,
  title,
  desc,
  tag,
  slug,
  icon: Icon,
  colSpan,
  surface,
  onApply,
}: BentoServiceCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpot({ x, y, active: true });
  };

  return (
    <motion.div
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className={`${colSpan} group relative overflow-hidden flex flex-col justify-between rounded-3xl ${surface} p-7 md:p-8 ring-1 ring-inset ring-hairline transition-all duration-300 hover:-translate-y-1 hover:ring-burgundy/45 hover:shadow-[0_20px_44px_-16px_rgba(84,43,56,0.14)]`}
    >
      {/* Interactive Cursor Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${spot.x}% ${spot.y}%, rgba(216,191,192,0.22), transparent 65%)`,
        }}
      />

      <div className="relative z-10">
        <div className="mb-5 flex items-center justify-between gap-3">
          <span className="rounded-full bg-ivory px-3 py-1 text-xs font-medium text-charcoal ring-1 ring-inset ring-hairline">
            #{String(index + 1).padStart(2, '0')}
          </span>
          <span className="text-xs font-medium text-sage">{tag}</span>
        </div>
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-ivory text-burgundy ring-1 ring-inset ring-hairline transition-transform duration-300 group-hover:scale-105 group-hover:bg-burgundy group-hover:text-ivory">
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="font-serif text-2xl font-normal text-charcoal">{title}</h3>
        <p className="mt-2.5 text-sm leading-relaxed text-muted">{desc}</p>
      </div>

      <div className="relative z-10 mt-6 flex items-center justify-between pt-4 border-t border-hairline/70">
        <Link
          to={`/services/info/${slug}`}
          className="text-sm font-medium text-charcoal underline decoration-taupe underline-offset-4 hover:decoration-burgundy hover:text-burgundy"
        >
          Learn More
        </Link>
        <button
          type="button"
          onClick={onApply}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-burgundy transition-transform duration-200 group-hover:translate-x-0.5"
        >
          Apply <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
