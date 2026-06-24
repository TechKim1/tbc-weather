/**
 * shared.jsx – Three.js 구름 형태 (CloudyIcon, OvercastIcon, RainIcon, SnowIcon 공용)
 * Canvas 내부에서만 사용해야 합니다.
 */

/** 3D 구름 형태 (Three.js 오브젝트) */
export function CloudMesh({ color = '#D8DEE8' }) {
  const mat = { roughness: 0.85, metalness: 0 };
  return (
    <group>
      {/* 왼쪽 볼록 */}
      <mesh position={[-0.32, 0, 0]}>
        <sphereGeometry args={[0.31, 18, 18]} />
        <meshStandardMaterial color={color} {...mat} />
      </mesh>
      {/* 중앙 볼록 (가장 큼) */}
      <mesh position={[0.06, 0.21, 0]}>
        <sphereGeometry args={[0.40, 18, 18]} />
        <meshStandardMaterial color={color} {...mat} />
      </mesh>
      {/* 오른쪽 볼록 */}
      <mesh position={[0.46, 0.04, 0]}>
        <sphereGeometry args={[0.27, 18, 18]} />
        <meshStandardMaterial color={color} {...mat} />
      </mesh>
      {/* 하단 채움 — 볼록들 사이의 빈 틈을 메움 */}
      <mesh position={[0.07, -0.14, 0]}>
        <boxGeometry args={[1.02, 0.38, 0.44]} />
        <meshStandardMaterial color={color} {...mat} />
      </mesh>
    </group>
  );
}
