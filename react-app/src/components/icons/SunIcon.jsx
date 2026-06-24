/**
 * SunIcon – 맑음 (SKY=1)
 * 노란 구체 + 8방향 광선, Z축 느리게 회전
 */
import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';

const RAY_ANGLES = Array.from({ length: 8 }, (_, i) => (i * Math.PI * 2) / 8);

function SunScene() {
  const groupRef = useRef();

  useFrame(({ clock }) => {
    if (groupRef.current) groupRef.current.rotation.z = clock.elapsedTime * 0.28;
  });

  return (
    <group ref={groupRef}>
      {/* 태양 구체 */}
      <mesh>
        <sphereGeometry args={[0.47, 32, 32]} />
        <meshStandardMaterial
          color="#FFB300"
          emissive="#FF6D00"
          emissiveIntensity={0.45}
          roughness={0.25}
          metalness={0.1}
        />
      </mesh>

      {/* 광선 8개 */}
      {RAY_ANGLES.map((angle, i) => (
        <mesh
          key={i}
          position={[Math.cos(angle) * 0.88, Math.sin(angle) * 0.88, 0]}
          rotation={[0, 0, angle + Math.PI / 2]}
        >
          <capsuleGeometry args={[0.045, 0.22, 4, 8]} />
          <meshStandardMaterial
            color="#FFD740"
            emissive="#FFB300"
            emissiveIntensity={0.35}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function SunIcon() {
  return (
    <Canvas
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0, 3.2], fov: 45 }}
      style={{ width: '100%', height: '100%' }}
      dpr={[1, 2]}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 3, 3]} intensity={1.3} />
      <pointLight position={[-2, 2, 2]} intensity={0.4} color="#FFF8E1" />
      <SunScene />
    </Canvas>
  );
}
