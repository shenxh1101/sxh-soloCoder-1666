import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function RadarStation({ position = [12, 0, 0] as [number, number, number] }) {
  const dishRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (dishRef.current) {
      dishRef.current.rotation.y += 0.01;
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 1, 0]}>
        <cylinderGeometry args={[1, 1.2, 2, 16]} />
        <meshStandardMaterial color="#2a4a70" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[0, 2.2, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.5, 12]} />
        <meshStandardMaterial color="#3d5a85" metalness={0.7} roughness={0.3} />
      </mesh>
      <group ref={dishRef} position={[0, 2.5, 0]}>
        <mesh rotation={[Math.PI / 4, 0, 0]}>
          <cylinderGeometry args={[1.2, 0.2, 0.2, 24, 1, true]} />
          <meshStandardMaterial color="#1e88ff" emissive="#1e88ff" emissiveIntensity={0.5} side={THREE.DoubleSide} metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh rotation={[Math.PI / 4, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[0, 1.2, 32]} />
          <meshBasicMaterial color="#00d9ff" transparent opacity={0.3} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <mesh position={[0, 2.5, 0]}>
        <sphereGeometry args={[2.5, 32, 32, 0, Math.PI * 2, 0, Math.PI / 6]} />
        <meshBasicMaterial color="#00d9ff" transparent opacity={0.04} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
