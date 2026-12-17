/**
 * Sovereign Ledger Motion & Choreography Tokens
 * Spring presets adapted from Starloom (add-to-cart-web/lib/tokens.ts & lib/random.ts)
 * for Framer Motion v11 + GSAP v3.12 in React 18.
 */

export const spring = {
  snappy: { type: 'spring' as const, stiffness: 420, damping: 28, mass: 0.8 },
  smooth: { type: 'spring' as const, stiffness: 260, damping: 26, mass: 1 },
  bouncy: { type: 'spring' as const, stiffness: 360, damping: 16, mass: 0.9 },
  morph: { type: 'spring' as const, stiffness: 220, damping: 24, mass: 1 },
  gentle: { type: 'spring' as const, stiffness: 150, damping: 22, mass: 1.1 },
} as const;

export const editorialEase = [0.22, 1, 0.36, 1] as const;

/** Deterministic PRNG adapted from Starloom lib/random.ts for subtle particle micro-interactions. */
export function createRandom(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
