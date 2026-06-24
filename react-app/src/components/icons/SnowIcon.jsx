/**
 * SnowIcon – 눈 (PTY=3)
 * 회청색 구름 + 흰 눈송이 파티클 천천히 낙하
 */
import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { CloudMesh } from './shared';

const FLAKE_COUNT = 16;

function SnowFlakes() {
  const meshRefs   = useRef([]);
  const flakesData = useRef(
    Array.from({ length: FLAKE_COUNT }, () => ({
      x:     (Math.random() - 0.5) * 0.88,
      y:     Math.random() * 1.3 - 0.35,
      speed: 0.006 + Math.random() * 0.008,
      drift: (Math.random() - 0.5) * 0.0035,
      size:  0.038 + Math.random() * 0.042,
    }))
  );

  useFrame(() => {
    flakesData.current.forEach((f, i) => {
      f.y -= f.speed;
      f.x += f.drift;
      if (f.y < -0.88) {
        f.y = 0.46;
        f.x = (Math.random() - 0.5) * 0.88;
      }
      const m = meshRefs.current[i];
      if (m) m.position.set(f.x, f.y, 0);
    });
  });

  return (
    <>
      {flakesData.current.map((f, i) => (
        <mesh
          key={i}
          ref={el => { meshRefs.current[i] = el; }}
          position={[f.x, f.y, 0]}
        >
          <sphereGeometry args={[f.size, 7, 7]} />
          <meshStandardMaterial color="#E8F4FD" />
        </mesh>
      ))}
    </>
  );
}

function SnowScene() {
  return (
    <>
      <group position={[0, 0.28, 0]}>
        <CloudMesh color="#90A4AE" />
      </group>
      <SnowFlakes />
    </>
  );
}

export default function SnowIcon() {
  return (
    <Canvas
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0, 3.2], fov: 45 }}
      style={{ width: '100%', height: '100%' }}
      dpr={[1, 2]}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[2, 3, 2]} intensity={0.9} />
      <SnowScene />
    </Canvas>
  );
}
