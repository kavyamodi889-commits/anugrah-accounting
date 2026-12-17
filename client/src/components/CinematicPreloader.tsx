import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const SEEN_KEY = 'anugrah_intro_seen';

export function CinematicPreloader({ onComplete }: { onComplete: () => void }) {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(15);
  const overlayRef = useRef<HTMLDivElement>(null);
  const emblemRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);

  const dismiss = () => {
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      // ignore storage errors
    }
    if (!overlayRef.current) {
      setVisible(false);
      onComplete();
      return;
    }
    gsap.to(overlayRef.current, {
      opacity: 0,
      duration: 0.55,
      ease: 'power2.inOut',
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

    const runIntro = async () => {
      // Real asset readiness: fonts + DOM load
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (!cancelled) setProgress(65);

      if (document.readyState !== 'complete') {
        await new Promise<void>((resolve) => {
          window.addEventListener('load', () => resolve(), { once: true });
          setTimeout(resolve, 1800);
        });
      }
      if (!cancelled) setProgress(100);
    };

    runIntro();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          if (!cancelled) dismiss();
        },
      });

      if (isReturning) {
        // Shortened transition for returning visitors (~1.2s)
        tl.fromTo(emblemRef.current, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.45 })
          .fromTo(titleRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4 }, '-=0.2')
          .to({}, { duration: 0.35 });
      } else {
        // Full 5-Scene Branded Cinematic Intro (~4.4s)
        tl.fromTo(sweepRef.current, { xPercent: -100, opacity: 0.6 }, { xPercent: 120, opacity: 0, duration: 1.4, ease: 'power2.out' })
          .fromTo(
            emblemRef.current,
            { opacity: 0, scale: 0.78, rotateY: -25 },
            { opacity: 1, scale: 1, rotateY: 0, duration: 1.1, ease: 'power3.out' },
            '-=1.0'
          )
          .fromTo(
            titleRef.current,
            { opacity: 0, y: 20, letterSpacing: '0.32em' },
            { opacity: 1, y: 0, letterSpacing: '0.18em', duration: 0.95, ease: 'power3.out' },
            '-=0.45'
          )
          .fromTo(
            taglineRef.current,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out' },
            '-=0.5'
          )
          .to({}, { duration: 0.9 });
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
      {/* Scene 01: Warm Champagne Radial Depth */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(233,225,213,0.75) 0%, rgba(248,246,241,0.96) 62%)',
        }}
      />

      {/* Light Sweep */}
      <div
        ref={sweepRef}
        className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-gold/15 to-transparent"
      />

      <div className="relative z-10 flex max-w-xl flex-col items-center">
        {/* Scene 02: 3D Metallic Champagne Emblem */}
        <div
          ref={emblemRef}
          className="mb-8 flex h-24 w-24 items-center justify-center rounded-2xl border border-gold/50 bg-gradient-to-br from-white via-ivory to-champagne shadow-xl"
          style={{ perspective: '800px' }}
        >
          <svg viewBox="0 0 40 40" className="h-12 w-12 text-gold-dark" fill="none">
            <path d="M20 5L33 32H27L20 17L13 32H7L20 5Z" fill="currentColor" />
            <path d="M13.5 25H26.5" stroke="#29252D" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="20" cy="10.5" r="1.8" fill="#29252D" />
          </svg>
        </div>

        {/* Scene 03: Typography Reveal */}
        <h1
          ref={titleRef}
          className="font-serif text-2xl sm:text-4xl font-semibold tracking-[0.18em] text-charcoal"
        >
          ANUGRAH ACCOUNTING
        </h1>
        <p
          ref={taglineRef}
          className="font-editorial mt-3 text-lg sm:text-xl italic text-gold-dark"
        >
          Clarity in Numbers. Confidence in Business.
        </p>

        {/* Scene 04: Real Asset-Readiness Progress Bar */}
        <div className="mt-10 w-56 overflow-hidden rounded-full bg-champagne/80 h-[2px]">
          <div
            className="h-full bg-gold transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Accessible Skip */}
      <button
        type="button"
        onClick={dismiss}
        className="absolute bottom-8 right-8 z-20 rounded-full border border-hairline bg-white/80 px-4 py-2 text-xs font-medium uppercase tracking-widest text-muted transition-colors hover:border-gold hover:text-charcoal"
      >
        Skip Intro &rarr;
      </button>
    </div>
  );
}
