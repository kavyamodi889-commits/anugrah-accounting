import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const SEEN_KEY = 'anugrah_intro_seen_v3';

export function CinematicPreloader({ onComplete }: { onComplete: () => void }) {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(15);
  const overlayRef = useRef<HTMLDivElement>(null);
  const emblemRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);

  const dismiss = () => {
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      // ignore
    }
    if (!overlayRef.current) {
      setVisible(false);
      onComplete();
      return;
    }
    gsap.to(overlayRef.current, {
      yPercent: -100,
      duration: 0.7,
      ease: 'power3.inOut',
      onComplete: () => {
        setVisible(false);
        onComplete();
      },
    });
  };

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setVisible(false);
      onComplete();
      return;
    }

    let isReturning = false;
    try {
      isReturning = sessionStorage.getItem(SEEN_KEY) === '1';
    } catch {
      isReturning = false;
    }

    let cancelled = false;

    const runAssets = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (!cancelled) setProgress(70);
      if (document.readyState !== 'complete') {
        await new Promise<void>((resolve) => {
          window.addEventListener('load', () => resolve(), { once: true });
          setTimeout(resolve, 1500);
        });
      }
      if (!cancelled) setProgress(100);
    };

    runAssets();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          if (!cancelled) dismiss();
        },
      });

      if (isReturning) {
        tl.fromTo(emblemRef.current, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.4 })
          .fromTo(titleRef.current, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35 }, '-=0.2')
          .to({}, { duration: 0.3 });
      } else {
        tl.fromTo(
          emblemRef.current,
          { opacity: 0, scale: 0.8, rotateY: -20 },
          { opacity: 1, scale: 1, rotateY: 0, duration: 0.95, ease: 'power3.out' }
        )
          .fromTo(
            titleRef.current,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' },
            '-=0.4'
          )
          .fromTo(
            taglineRef.current,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.75, ease: 'power2.out' },
            '-=0.45'
          )
          .to({}, { duration: 0.85 });
      }
    }, overlayRef);

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-label="Anugrah Accounting Introduction"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-ivory px-6 text-center"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(216,191,192,0.32) 0%, rgba(246,242,234,0.98) 64%)',
        }}
      />

      <div className="relative z-10 flex max-w-xl flex-col items-center">
        <div
          ref={emblemRef}
          className="mb-8 flex h-24 w-24 items-center justify-center rounded-2xl bg-burgundy text-ivory shadow-xl"
        >
          <svg viewBox="0 0 40 40" className="h-12 w-12" fill="none">
            <path d="M20 5L33 32H27L20 17L13 32H7L20 5Z" fill="currentColor" />
            <path d="M13.5 25H26.5" stroke="#C6AA83" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>

        <h1
          ref={titleRef}
          className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-charcoal"
        >
          Anugrah Accounting
        </h1>
        <p
          ref={taglineRef}
          className="font-editorial mt-3 text-lg sm:text-2xl italic text-burgundy"
        >
          Financial Clarity. Business Confidence.
        </p>

        <div className="mt-10 flex flex-col items-center gap-2.5">
          <div className="w-56 overflow-hidden rounded-full bg-taupe/40 h-[2px]">
            <div
              className="h-full bg-burgundy transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="tabular-nums-ledger text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
            {progress}% &bull; Karamsad, Gujarat
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={dismiss}
        className="absolute bottom-8 right-8 z-20 rounded-full border border-taupe bg-white/80 px-4 py-2 text-xs font-medium uppercase tracking-widest text-charcoal transition-colors hover:border-burgundy hover:bg-burgundy hover:text-ivory"
      >
        Skip Intro &rarr;
      </button>
    </div>
  );
}
