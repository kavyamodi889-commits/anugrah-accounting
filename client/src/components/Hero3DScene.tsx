import React, { Component, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float } from '@react-three/drei';
import * as THREE from 'three';

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function FinancialSculpture({ mouse }: { mouse: React.MutableRefObject<{ x: number; y: number }> }) {
  const groupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        mouse.current.x * 0.35 + t * 0.12,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        mouse.current.y * 0.18,
        0.05
      );
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.15;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.x -= delta * 0.18;
    }
  });

  return (
    <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.45}>
      <group ref={groupRef}>
        {/* Outer Champagne Gold Ring */}
        <mesh ref={outerRingRef} rotation={[Math.PI / 5, 0, 0]} castShadow>
          <torusGeometry args={[1.65, 0.045, 24, 96]} />
          <meshStandardMaterial color="#C6A66B" metalness={0.85} roughness={0.22} />
        </mesh>

        {/* Inner Architectural Ring */}
        <mesh ref={innerRingRef} rotation={[-Math.PI / 3, Math.PI / 4, 0]} castShadow>
          <torusGeometry args={[1.25, 0.03, 20, 80]} />
          <meshStandardMaterial color="#A8894F" metalness={0.8} roughness={0.28} />
        </mesh>

        {/* Central Faceted Gold Core */}
        <mesh position={[0, 0.15, 0]} castShadow>
          <octahedronGeometry args={[0.52, 0]} />
          <meshStandardMaterial color="#D8BE8D" metalness={0.9} roughness={0.18} />
        </mesh>

        {/* Ascending Financial Pillars (Ivory & Champagne) */}
        {[
          { x: -0.68, h: 0.55, color: '#E9E1D5' },
          { x: -0.25, h: 0.85, color: '#F0ECE5' },
          { x: 0.25, h: 1.1, color: '#C6A66B' },
          { x: 0.68, h: 1.4, color: '#29252D' },
        ].map((bar, i) => (
          <mesh key={i} position={[bar.x, -1.1 + bar.h / 2, 0.35]} castShadow>
            <boxGeometry args={[0.2, bar.h, 0.2]} />
            <meshStandardMaterial color={bar.color} metalness={0.25} roughness={0.35} />
          </mesh>
        ))}

        {/* Subtle Base Ledger Disc */}
        <mesh position={[0, -1.18, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <cylinderGeometry args={[1.35, 1.45, 0.06, 64]} />
          <meshStandardMaterial color="#F0ECE5" metalness={0.1} roughness={0.6} />
        </mesh>
      </group>
    </Float>
  );
}

function StaticHeroFallback() {
  return (
    <div className="relative flex h-[380px] md:h-[460px] w-full items-center justify-center rounded-3xl border border-hairline bg-gradient-to-br from-white via-ivory to-champagne/40 p-8 luxury-shadow">
      <div className="text-center">
        <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full border border-gold/40 bg-white shadow-sm">
          <svg viewBox="0 0 36 36" className="h-12 w-12 text-gold-dark" fill="none">
            <path d="M18 4L30 28H24.5L18 14.5L11.5 28H6L18 4Z" fill="currentColor" />
            <path d="M12.5 22.5H23.5" stroke="#29252D" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <p className="font-editorial text-xl italic text-charcoal">
          Precision &bull; Integrity &bull; Growth
        </p>
        <p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted">
          Anugrah Financial Architecture
        </p>
      </div>
    </div>
  );
}

export function Hero3DScene() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (reducedMotion) {
    return <StaticHeroFallback />;
  }

  return (
    <WebGLErrorBoundary fallback={<StaticHeroFallback />}>
      <div
        className="relative h-[380px] md:h-[480px] w-full cursor-grab active:cursor-grabbing"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          mouse.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          mouse.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        }}
        onMouseLeave={() => {
          mouse.current.x = 0;
          mouse.current.y = 0;
        }}
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.4, 5.2], fov: 42 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.85} />
          <directionalLight position={[5, 8, 5]} intensity={1.4} color="#FFF8EB" castShadow />
          <pointLight position={[-4, 2, -2]} intensity={0.6} color="#C6A66B" />
          <Suspense fallback={null}>
            <FinancialSculpture mouse={mouse} />
            <ContactShadows position={[0, -1.65, 0]} opacity={0.22} scale={7} blur={2.4} />
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
