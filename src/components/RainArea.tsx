import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function RainArea() {
  const count = 1500;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const drops = useMemo(() => {
    const arr: { x: number; y: number; z: number; speed: number }[] = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: -18 + Math.random() * 10,
        y: Math.random() * 15,
        z: -5 + Math.random() * 15,
        speed: 0.15 + Math.random() * 0.1,
      });
    }
    return arr;
  }, [count]);

  useFrame(() => {
    if (!meshRef.current) return;
    drops.forEach((drop, i) => {
      drop.y -= drop.speed;
      if (drop.y < 0) drop.y = 15;
      dummy.position.set(drop.x, drop.y, drop.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <mesh position={[-13, 0, 2.5]}>
        <cylinderGeometry args={[8, 8, 0.05, 32]} />
        <meshBasicMaterial color="#1e88ff" transparent opacity={0.15} />
      </mesh>
      <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
        <cylinderGeometry args={[0.02, 0.02, 0.4, 4]} />
        <meshBasicMaterial color="#5eb3ff" transparent opacity={0.6} />
      </instancedMesh>
    </group>
  );
}
