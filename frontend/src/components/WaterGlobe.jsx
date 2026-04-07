import React, { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function WaterSphere({ usagePercent = 0.5 }) {
  const meshRef = useRef();
  const ringRef = useRef();
  const innerRef = useRef();

  const mainColor = useMemo(() => {
    if (usagePercent > 1) return new THREE.Color('#ff4444');
    if (usagePercent > 0.8) return new THREE.Color('#ff8800');
    return new THREE.Color('#00c8ff');
  }, [usagePercent]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (meshRef.current) {
      meshRef.current.rotation.y = t * 0.18;
      meshRef.current.rotation.x = Math.sin(t * 0.12) * 0.12;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y = -t * 0.22;
      innerRef.current.rotation.z = t * 0.08;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.1;
    }
  });

  return (
    <group>
      <mesh scale={1.18}>
        <sphereGeometry args={[1.8, 32, 32]} />
        <meshBasicMaterial color={mainColor} transparent opacity={0.06} side={THREE.BackSide} />
      </mesh>
      <mesh ref={meshRef}>
        <sphereGeometry args={[1.8, 64, 64]} />
        <meshPhongMaterial
          color={mainColor}
          emissive={mainColor}
          emissiveIntensity={0.15}
          transparent
          opacity={0.82}
          shininess={80}
          specular={new THREE.Color('#ffffff')}
        />
      </mesh>
      <mesh ref={innerRef} scale={0.82}>
        <sphereGeometry args={[1.8, 32, 32]} />
        <meshPhongMaterial
          color={new THREE.Color('#00ffcc')}
          transparent
          opacity={0.18}
          shininess={120}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.15, 0.04, 16, 100]} />
        <meshBasicMaterial color={mainColor} transparent opacity={0.5} />
      </mesh>
      <mesh rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[2.2, 0.02, 12, 80]} />
        <meshBasicMaterial color={new THREE.Color('#00ffcc')} transparent opacity={0.25} />
      </mesh>
    </group>
  );
}

function Particles() {
  const count = 100;
  const ref = useRef();

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 3 + Math.random() * 4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.04;
      ref.current.rotation.x = state.clock.elapsedTime * 0.02;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#00c8ff" transparent opacity={0.55} sizeAttenuation />
    </points>
  );
}

function FloatingRings() {
  const ref = useRef();
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x = state.clock.elapsedTime * 0.15;
      ref.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });
  return (
    <group ref={ref}>
      {[2.6, 3.2, 3.9].map((r, i) => (
        <mesh key={i} rotation={[Math.PI / (2 + i), i * 0.5, 0]}>
          <torusGeometry args={[r, 0.015, 8, 60]} />
          <meshBasicMaterial color="#00c8ff" transparent opacity={0.12 - i * 0.03} />
        </mesh>
      ))}
    </group>
  );
}

function GlobeFallback({ usagePercent }) {
  const pct = Math.round((usagePercent || 0) * 100);
  return (
    <div style={{
      width: '100%', height: '100%',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: 12
    }}>
      <div style={{ fontSize: '6rem', animation: 'float 2s ease-in-out infinite' }}>💧</div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent)' }}>{pct}%</div>
    </div>
  );
}

class GlobeErrorBoundary extends React.Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) return <GlobeFallback usagePercent={this.props.usagePercent} />;
    return this.props.children;
  }
}

export default function WaterGlobe({ usagePercent = 0, size = '400px' }) {
  return (
    <div style={{ width: size, height: size }}>
      <GlobeErrorBoundary usagePercent={usagePercent}>
        <Suspense fallback={<GlobeFallback usagePercent={usagePercent} />}>
          <Canvas
            camera={{ position: [0, 0, 6], fov: 42 }}
            gl={{ antialias: true, alpha: true }}
            style={{ borderRadius: '50%' }}
          >
            <ambientLight intensity={0.4} />
            <pointLight position={[8, 8, 8]} intensity={2} color="#00c8ff" />
            <pointLight position={[-8, -4, -4]} intensity={1} color="#0040ff" />
            <pointLight position={[0, -8, 4]} intensity={0.8} color="#00ffcc" />
            <WaterSphere usagePercent={usagePercent} />
            <Particles />
            <FloatingRings />
          </Canvas>
        </Suspense>
      </GlobeErrorBoundary>
    </div>
  );
}
