import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useScrollStore } from '../../hooks/useScrollStore';

export const StatsHologram3D: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const ringGroupRef = useRef<THREE.Group>(null);
  const plateStackRef = useRef<THREE.Group>(null);

  const progress = useScrollStore((s) => s.progress);

  useFrame((state, delta) => {
    const isStatsActive = progress >= 0.66 && progress <= 0.84;
    if (groupRef.current) {
      groupRef.current.visible = isStatsActive;
    }
    if (!isStatsActive) return;

    const t = state.clock.elapsedTime;

    // 1. Rotating concentric holographic rings
    if (ringGroupRef.current) {
      ringGroupRef.current.rotation.z += delta * 0.4;
      ringGroupRef.current.rotation.y = Math.sin(t * 0.8) * 0.2;
    }

    // 2. Growing plate stack
    if (plateStackRef.current) {
      const targetScaleY = THREE.MathUtils.clamp((progress - 0.68) / 0.08, 0.2, 1.0);
      plateStackRef.current.scale.y = THREE.MathUtils.damp(
        plateStackRef.current.scale.y,
        targetScaleY,
        4,
        delta
      );
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -2]}>
      {/* Concentric Holographic Energy Rings */}
      <group ref={ringGroupRef} position={[0, 0.4, -1]}>
        <mesh>
          <ringGeometry args={[2.8, 2.9, 64]} />
          <meshBasicMaterial
            color="#C6FF00"
            transparent
            opacity={0.3}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <ringGeometry args={[2.2, 2.26, 48]} />
          <meshBasicMaterial
            color="#C6FF00"
            transparent
            opacity={0.25}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh rotation={[0, 0, -Math.PI / 3]}>
          <ringGeometry args={[1.6, 1.65, 36]} />
          <meshBasicMaterial
            color="#FF4D1A"
            transparent
            opacity={0.2}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Growing Plate Stack in Floor Perspective */}
      <group ref={plateStackRef} position={[0, -1.8, 0]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[0, i * 0.16, 0]} rotation={[0, i * 0.3, 0]}>
            <cylinderGeometry args={[1.2 - i * 0.08, 1.2 - i * 0.08, 0.14, 32]} />
            <meshStandardMaterial
              color="#111116"
              metalness={0.8}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};

