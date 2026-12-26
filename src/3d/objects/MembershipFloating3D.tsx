import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useScrollStore } from '../../hooks/useScrollStore';

export const MembershipFloating3D: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Group>(null);
  const eliteRef = useRef<THREE.Group>(null);
  const titanRef = useRef<THREE.Group>(null);

  const progress = useScrollStore((s) => s.progress);

  useFrame((state, delta) => {
    const isMembershipActive = progress >= 0.82 && progress <= 0.95;
    if (groupRef.current) {
      groupRef.current.visible = isMembershipActive;
    }
    if (!isMembershipActive) return;

    const t = state.clock.elapsedTime;
    const tiltX = state.pointer.y * 0.2;
    const tiltY = state.pointer.x * 0.25;

    // 1. Core: Single Plate rotation + hover tilt
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.35;
      coreRef.current.rotation.x = tiltX;
      coreRef.current.position.y = 1.6 + Math.sin(t * 1.5) * 0.08;
    }

    // 2. Elite: Stacked plates + Orbiting Halo
    if (eliteRef.current) {
      eliteRef.current.rotation.y += delta * 0.5;
      eliteRef.current.rotation.x = tiltX;
      eliteRef.current.rotation.z = tiltY;
      eliteRef.current.position.y = 1.9 + Math.sin(t * 1.8 + 1) * 0.1;
    }

    // 3. Titan: Fully Loaded Barbell Segment
    if (titanRef.current) {
      titanRef.current.rotation.y += delta * 0.3;
      titanRef.current.rotation.z = Math.sin(t * 1.2) * 0.08 + tiltY;
      titanRef.current.position.y = 1.6 + Math.sin(t * 1.4 + 2) * 0.08;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -2.5]}>
      {/* Tier 1 (Core): Single Plate */}
      <group ref={coreRef} position={[-3.6, 1.6, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.75, 0.75, 0.12, 32]} />
          <meshStandardMaterial color="#14141C" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.14, 24]} />
          <meshStandardMaterial color="#ECEFF1" metalness={0.95} roughness={0.1} />
        </mesh>
      </group>

      {/* Tier 2 (Elite - Featured): Triple Stacked Plates with Orbiting Halo */}
      <group ref={eliteRef} position={[0, 1.9, 0]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, (i - 1) * 0.14]}>
            <cylinderGeometry args={[0.9, 0.9, 0.11, 32]} />
            <meshStandardMaterial color="#111116" metalness={0.85} roughness={0.25} />
          </mesh>
        ))}
        {/* Orbiting Golden/Lime Halo */}
        <mesh rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[1.35, 0.025, 16, 48]} />
          <meshBasicMaterial
            color="#C6FF00"
            transparent
            opacity={0.7}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* Tier 3 (Titan): Loaded Heavy Barbell */}
      <group ref={titanRef} position={[3.6, 1.6, 0]}>
        {/* Chrome shaft */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.07, 0.07, 2.2, 24]} />
          <meshStandardMaterial color="#F4F6F8" metalness={0.98} roughness={0.1} />
        </mesh>
        {/* Left Bumper Cluster */}
        <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.65, 0, 0]}>
          <cylinderGeometry args={[0.8, 0.8, 0.35, 32]} />
          <meshStandardMaterial color="#0A0A0E" metalness={0.6} roughness={0.4} />
        </mesh>
        {/* Right Bumper Cluster */}
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0.65, 0, 0]}>
          <cylinderGeometry args={[0.8, 0.8, 0.35, 32]} />
          <meshStandardMaterial color="#0A0A0E" metalness={0.6} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
};

