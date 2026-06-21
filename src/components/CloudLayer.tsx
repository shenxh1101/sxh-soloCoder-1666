import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CloudLayerProps {
  count?: number;
}

function Cloud({ position, scale }: { position: [number, number, number]; scale: number }) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.x += 0.003;
      if (groupRef.current.position.x > 25) {
        groupRef.current.position.x = -25;
      }
      groupRef.current.position.y = position[1] + Math.sin(state.clock.getElapsedTime() + position[0]) * 0.1;
    }
  });
  return (
    <group ref={groupRef} position={position} scale={scale}>
      <mesh>
        <sphereGeometry args={[1, 12, 12]} />
        <meshStandardMaterial color="#7a8fa8" transparent opacity={0.35} roughness={1} />
      </mesh>
      <mesh position={[0.9, 0.2, 0]}>
        <sphereGeometry args={[0.8, 12, 12]} />
        <meshStandardMaterial color="#7a8fa8" transparent opacity={0.35} roughness={1} />
      </mesh>
      <mesh position={[-0.9, 0.1, 0]}>
        <sphereGeometry args={[0.85, 12, 12]} />
        <meshStandardMaterial color="#7a8fa8" transparent opacity={0.35} roughness={1} />
      </mesh>
      <mesh position={[0, 0.5, 0.3]}>
        <sphereGeometry args={[0.7, 12, 12]} />
        <meshStandardMaterial color="#7a8fa8" transparent opacity={0.35} roughness={1} />
      </mesh>
    </group>
  );
}

export default function CloudLayer({ count = 8 }: CloudLayerProps) {
  const clouds = useMemo(() => {
    const list: { pos: [number, number, number]; scale: number }[] = [];
    for (let i = 0; i < count; i++) {
      list.push({
        pos: [(Math.random() - 0.5) * 50, 12 + Math.random() * 4, (Math.random() - 0.5) * 30],
        scale: 1.5 + Math.random() * 1.5,
      });
    }
    return list;
  }, [count]);

  return (
    <group>
      {clouds.map((c, i) => (
        <Cloud key={i} position={c.pos} scale={c.scale} />
      ))}
    </group>
  );
}
