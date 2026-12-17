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

function ArchitecturalWorld({ mouse }: { mouse: React.MutableRefObject<{ x: number; y: number }> }) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const orbitRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const scrollProgress = Math.min(window.scrollY / 600, 1);
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        mouse.current.x * 0.38 + t * 0.11 + scrollProgress * 0.45,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        mouse.current.y * 0.16 - scrollProgress * 0.12,
        0.05
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        -scrollProgress * 0.25,
        0.05
      );
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.14;
    }
    if (orbitRef.current) {
      orbitRef.current.rotation.y -= delta * 0.25;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.22} floatIntensity={0.45}>
      <group ref={groupRef}>
        {/* Deep Burgundy Architectural Arch Ring */}
        <mesh ref={ringRef} rotation={[Math.PI / 5, 0.2, 0]} castShadow>
          <torusGeometry args={[1.65, 0.055, 24, 96]} />
          <meshStandardMaterial color="#542B38" metalness={0.48} roughness={0.28} />
        </mesh>

        {/* Soft Taupe Secondary Ring */}
        <mesh rotation={[-Math.PI / 3, Math.PI / 4, 0]} castShadow>
          <torusGeometry args={[1.3, 0.025, 20, 80]} />
          <meshStandardMaterial color="#C7BCAF" metalness={0.35} roughness={0.45} />
        </mesh>

        {/* Orbiting Architectural Nodes */}
        <group ref={orbitRef}>
          <mesh position={[1.65, 0.25, 0]} castShadow>
            <octahedronGeometry args={[0.11, 0]} />
            <meshStandardMaterial color="#C6AA83" metalness={0.75} roughness={0.22} />
          </mesh>
          <mesh position={[-1.5, -0.2, 0.5]} castShadow>
            <sphereGeometry args={[0.08, 24, 24]} />
            <meshStandardMaterial color="#89947D" metalness={0.35} roughness={0.35} />
          </mesh>
        </group>

        {/* Central Frosted Ledger Planes */}
        <mesh position={[0, 0.2, -0.15]} rotation={[0.1, -0.25, 0]} castShadow>
          <boxGeometry args={[1.35, 1.75, 0.06]} />
          <meshStandardMaterial color="#EEE8DE" metalness={0.1} roughness={0.55} />
        </mesh>
        <mesh position={[0.25, 0.05, 0.12]} rotation={[-0.08, 0.2, 0]} castShadow>
          <boxGeometry args={[1.15, 1.5, 0.05]} />
          <meshStandardMaterial color="#FFFFFF" metalness={0.05} roughness={0.45} />
        </mesh>

        {/* Ascending Financial Columns (Champagne, Sage, Burgundy, Charcoal) */}
        {[
          { x: -0.62, h: 0.55, color: '#B8C8D2' },
          { x: -0.2, h: 0.85, color: '#89947D' },
          { x: 0.22, h: 1.15, color: '#C6AA83' },
          { x: 0.64, h: 1.45, color: '#542B38' },
        ].map((bar, i) => (
          <mesh key={i} position={[bar.x, -1.05 + bar.h / 2, 0.45]} castShadow>
            <boxGeometry args={[0.2, bar.h, 0.2]} />
            <meshStandardMaterial color={bar.color} metalness={0.22} roughness={0.38} />
          </mesh>
        ))}

        {/* Studio Pedestal */}
        <mesh position={[0, -1.14, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <cylinderGeometry args={[1.45, 1.55, 0.06, 64]} />
          <meshStandardMaterial color="#EEE8DE" metalness={0.05} roughness={0.7} />
        </mesh>

        {/* Champagne Ledger Precision Bar */}
        <mesh position={[0, 1.15, 0.15]} rotation={[0, 0, -0.04]} castShadow>
          <boxGeometry args={[1.8, 0.035, 0.035]} />
          <meshStandardMaterial color="#C6AA83" metalness={0.8} roughness={0.22} />
        </mesh>
      </group>
    </Float>
  );
}

function StaticHeroFallback() {
  return (
    <div className="relative flex h-[380px] md:h-[460px] w-full items-center justify-center rounded-3xl border border-hairline bg-cream/80 p-8">
      <div className="text-center">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-burgundy text-ivory shadow-md">
          <svg viewBox="0 0 36 36" className="h-10 w-10" fill="none">
            <path d="M18 5L29 28H24L18 15L12 28H7L18 5Z" fill="currentColor" />
            <path d="M12.5 22.5H23.5" stroke="#C6AA83" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <p className="font-serif text-2xl text-charcoal">Financial Clarity. Business Confidence.</p>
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

  if (reducedMotion) return <StaticHeroFallback />;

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
          camera={{ position: [0, 0.35, 5.2], fov: 42 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.9} />
          <directionalLight position={[5, 8, 5]} intensity={1.35} color="#FFFBF4" castShadow />
          <pointLight position={[-4, 2, -2]} intensity={0.55} color="#D8BFC0" />
          <Suspense fallback={null}>
            <ArchitecturalWorld mouse={mouse} />
            <ContactShadows position={[0, -1.6, 0]} opacity={0.2} scale={7} blur={2.4} />
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
