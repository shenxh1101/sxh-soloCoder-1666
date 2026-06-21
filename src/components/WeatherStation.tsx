import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '@/store/useAppStore';

interface WeatherStationProps {
  id: string;
  position: [number, number, number];
  name: string;
  isSelected: boolean;
  onClick: () => void;
}

export default function WeatherStation({ id, position, name, isSelected, onClick }: WeatherStationProps) {
  const weatherData = useAppStore(s => s.weatherData);
  const stations = useAppStore(s => s.stations);
  const station = stations.find(s => s.id === id);
  const latest = useMemo(
    () => weatherData.filter(d => d.stationId === id).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0],
    [weatherData, id],
  );
  const isWarning = station?.status === 'warning' || (latest && (latest.windSpeed > 10.8 || latest.visibility < 500));

  const pulseRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (pulseRef.current && isWarning) {
      const t = state.clock.getElapsedTime();
      const scale = 1 + Math.sin(t * 3) * 0.15;
      pulseRef.current.scale.setScalar(scale);
    }
  });

  const color = isWarning ? '#ff4757' : isSelected ? '#00d9ff' : '#1e88ff';

  return (
    <group position={position} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.4, 0.5, 0.8, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isWarning ? 1.2 : 0.6} roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.8, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0, 1.6, 0]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={isWarning ? 2 : 1.2} />
      </mesh>
      {isWarning && (
        <mesh ref={pulseRef} position={[0, 1.6, 0]}>
          <sphereGeometry args={[0.4, 16, 16]} />
          <meshBasicMaterial color="#ff4757" transparent opacity={0.25} />
        </mesh>
      )}

      <Billboard position={[0, 2.6, 0]}>
        <group>
          <mesh>
            <planeGeometry args={[2.6, 0.8]} />
            <meshBasicMaterial color="rgba(10,22,40,0.85)" transparent />
          </mesh>
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[2.58, 0.78]} />
            <meshBasicMaterial color="transparent" transparent />
          </mesh>
          <Text
            position={[0, 0.18, 0.02]}
            fontSize={0.18}
            color={isWarning ? '#ff4757' : '#00d9ff'}
            anchorX="center"
            anchorY="middle"
            font={undefined as unknown as string}
          >
            {name}
          </Text>
          {latest && (
            <Text
              position={[0, -0.14, 0.02]}
              fontSize={0.13}
              color="#e2e8f0"
              anchorX="center"
              anchorY="middle"
              font={undefined as unknown as string}
            >
              {latest.temperature.toFixed(1)}°C | {latest.windSpeed.toFixed(1)}m/s
            </Text>
          )}
        </group>
      </Billboard>
    </group>
  );
}
