/**
 * RainIcon – 비 (PTY=1) / 소나기 (PTY=4) / 진눈깨비 (PTY=2)
 * 어두운 구름 + 파란 빗방울 파티클 낙하 애니메이션
 */
import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { CloudMesh } from './shared';

const DROP_COUNT = 18;

function RainDrops() {
  const meshRefs   = useRef([]);
  const dropsData  = useRef(
    Array.from({ length: DROP_COUNT }, () => ({
      x:     (Math.random() - 0.5) * 0.88,
      y:     Math.random() * 1.3 - 0.35,
      speed: 0.017 + Math.random() * 0.016,
    }))
  );

  useFrame(() => {
    dropsData.current.forEach((d, i) => {
      d.y -= d.speed;
      if (d.y < -0.88) {
        d.y = 0.46;
        d.x = (Math.random() - 0.5) * 0.88;
      }
      const m = meshRefs.current[i];
      if (m) m.position.set(d.x, d.y, 0);
    });
  });

  return (
    <>
      {dropsData.current.map((d, i) => (
        <mesh
          key={i}
          ref={el => { meshRefs.current[i] = el; }}
          position={[d.x, d.y, 0]}
          rotation={[0.12, 0, 0.14]}
        >
          <capsuleGeometry args={[0.022, 0.1, 4, 6]} />
          <meshStandardMaterial color="#42A5F5" transparent opacity={0.82} />
        </mesh>
      ))}
    </>
  );
}

function RainScene() {
  return (
    <>
      <group position={[0, 0.33, 0]}>
        <CloudMesh color="#6D8FA6" />
      </group>
      <RainDrops />
    </>
  );
}

export default function RainIcon() {
  return (
    <Canvas
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0, 3.2], fov: 45 }}
      style={{ width: '100%', height: '100%' }}
      dpr={[1, 2]}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[2, 3, 2]} intensity={0.9} />
      <RainScene />
    </Canvas>
  );
}
