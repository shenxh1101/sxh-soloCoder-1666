import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface BuildingProps {
  position: [number, number, number];
  size: [number, number, number];
  color?: string;
}

function Building({ position, size, color = '#1e3a5f' }: BuildingProps) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.7} metalness={0.2} />
    </mesh>
  );
}

function BuildingLights({ position, size }: { position: [number, number, number]; size: [number, number, number] }) {
  const [w, h, d] = size;
  const lights: JSX.Element[] = [];
  const cols = Math.max(2, Math.floor(w / 1.2));
  const rows = Math.max(3, Math.floor(h / 1.5));
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const isLit = Math.random() > 0.35;
      lights.push(
        <mesh
          key={`${i}-${j}-front`}
          position={[
            position[0] - w / 2 + (i + 0.5) * (w / cols),
            position[1] - h / 2 + (j + 0.5) * (h / rows),
            position[2] + d / 2 + 0.01,
          ]}
        >
          <planeGeometry args={[0.5, 0.7]} />
          <meshBasicMaterial color={isLit ? '#ffd27a' : '#0a1628'} transparent opacity={isLit ? 0.9 : 0.3} />
        </mesh>,
      );
      lights.push(
        <mesh
          key={`${i}-${j}-back`}
          position={[
            position[0] - w / 2 + (i + 0.5) * (w / cols),
            position[1] - h / 2 + (j + 0.5) * (h / rows),
            position[2] - d / 2 - 0.01,
          ]}
          rotation={[0, Math.PI, 0]}
        >
          <planeGeometry args={[0.5, 0.7]} />
          <meshBasicMaterial color={isLit ? '#ffd27a' : '#0a1628'} transparent opacity={isLit ? 0.9 : 0.3} />
        </mesh>,
      );
    }
  }
  return <>{lights}</>;
}

export default function CityModel() {
  const buildings = useMemo(() => {
    const list: { pos: [number, number, number]; size: [number, number, number]; color: string }[] = [];
    const palette = ['#1e3a5f', '#234066', '#1a3355', '#2a4a70', '#18304d'];
    for (let x = -14; x <= 14; x += 3) {
      for (let z = -14; z <= 14; z += 3) {
        if (Math.abs(x) < 3 && Math.abs(z) < 3) continue;
        if (Math.random() < 0.2) continue;
        const h = 2 + Math.random() * 10;
        const w = 1.5 + Math.random() * 1.2;
        const d = 1.5 + Math.random() * 1.2;
        list.push({
          pos: [x + (Math.random() - 0.5), h / 2, z + (Math.random() - 0.5)],
          size: [w, h, d],
          color: palette[Math.floor(Math.random() * palette.length)],
        });
      }
    }
    return list;
  }, []);

  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.0005;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#0d1e3a" roughness={0.9} />
      </mesh>
      <gridHelper args={[60, 30, 'rgba(30,136,255,0.15)', 'rgba(30,136,255,0.05)']} position={[0, 0.01, 0]} />

      {buildings.map((b, i) => (
        <group key={i}>
          <Building position={b.pos} size={b.size} color={b.color} />
          <BuildingLights position={b.pos} size={b.size} />
        </group>
      ))}
    </group>
  );
}
