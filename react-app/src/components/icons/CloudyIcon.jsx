/**
 * CloudyIcon – 구름많음 (SKY=3)
 * 흰 구름 + 배경에서 살짝 보이는 태양
 */
import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { CloudMesh } from './shared';

const RAY_ANGLES = Array.from({ length: 8 }, (_, i) => (i * Math.PI * 2) / 8);

function PartlyCloudyScene() {
  const cloudRef = useRef();
  const sunRef   = useRef();

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (cloudRef.current) cloudRef.current.position.y = -0.04 + Math.sin(t * 0.7) * 0.04;
    if (sunRef.current)   sunRef.current.rotation.z   = t * 0.22;
  });

  return (
    <>
      {/* 태양 (구름 뒤, 오른쪽 위) */}
      <group ref={sunRef} position={[0.28, 0.32, -0.35]}>
        <mesh>
          <sphereGeometry args={[0.36, 24, 24]} />
          <meshStandardMaterial
            color="#FFB300"
            emissive="#FF6D00"
            emissiveIntensity={0.5}
          />
        </mesh>
        {RAY_ANGLES.map((angle, i) => (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.64, Math.sin(angle) * 0.64, 0]}
            rotation={[0, 0, angle + Math.PI / 2]}
          >
            <capsuleGeometry args={[0.032, 0.16, 4, 6]} />
            <meshStandardMaterial color="#FFD740" emissive="#FFB300" emissiveIntensity={0.3} />
          </mesh>
        ))}
      </group>

      {/* 구름 (전면) */}
      <group ref={cloudRef} position={[-0.12, -0.04, 0]}>
        <CloudMesh color="#E2E8F4" />
      </group>
    </>
  );
}

export default function CloudyIcon() {
  return (
    <Canvas
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0, 3.2], fov: 45 }}
      style={{ width: '100%', height: '100%' }}
      dpr={[1, 2]}
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[3, 3, 3]} intensity={1.1} />
      <PartlyCloudyScene />
    </Canvas>
  );
}
