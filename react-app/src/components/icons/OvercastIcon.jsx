/**
 * OvercastIcon – 흐림 (SKY=4)
 * 회색 구름 두 겹, 태양 없음
 */
import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { CloudMesh } from './shared';

function OvercastScene() {
  const cloudRef = useRef();

  useFrame(({ clock }) => {
    if (cloudRef.current)
      cloudRef.current.position.y = Math.sin(clock.elapsedTime * 0.55) * 0.04;
  });

  return (
    <group ref={cloudRef}>
      {/* 앞 구름 */}
      <CloudMesh color="#90A4AE" />
      {/* 뒤 구름 (조금 어둡고 아래) */}
      <group position={[0.08, -0.22, -0.3]}>
        <CloudMesh color="#78909C" />
      </group>
    </group>
  );
}

export default function OvercastIcon() {
  return (
    <Canvas
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0, 3.2], fov: 45 }}
      style={{ width: '100%', height: '100%' }}
      dpr={[1, 2]}
    >
      <ambientLight intensity={0.8} />
      <directionalLight position={[2, 3, 2]} intensity={0.9} />
      <OvercastScene />
    </Canvas>
  );
}
