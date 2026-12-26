import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useScrollStore } from '../../hooks/useScrollStore';
import { useQualityStore } from '../../hooks/useQualityStore';

export const HeroAtmosphere3D: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const orbitingPlateGroupRef = useRef<THREE.Group>(null);
  const shockwaveRef = useRef<THREE.Mesh>(null);
  const voltTextRef = useRef<THREE.Group>(null);

  const progress = useScrollStore((s) => s.progress);
  const config = useQualityStore((s) => s.config);

  useFrame((state, delta) => {
    if (progress > 0.22) {
      if (groupRef.current) groupRef.current.visible = false;
      return;
    }
    if (groupRef.current) groupRef.current.visible = true;

    const t = state.clock.elapsedTime;

    // 1. Orbiting weight plates around the barbell
    if (orbitingPlateGroupRef.current) {
      orbitingPlateGroupRef.current.rotation.y += delta * 0.45;
      orbitingPlateGroupRef.current.rotation.z = Math.sin(t * 0.8) * 0.15;
    }

    // 2. Dual Energy Rings
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = t * 0.6;
      ring1Ref.current.rotation.y = t * 0.8;
      const s1 = 1.0 + Math.sin(t * 3.0) * 0.05;
      ring1Ref.current.scale.set(s1, s1, s1);
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = -t * 0.7;
      ring2Ref.current.rotation.z = t * 0.5;
      const s2 = 1.0 + Math.cos(t * 2.5) * 0.06;
      ring2Ref.current.scale.set(s2, s2, s2);
    }

    // 3. Slow shockwave pulse behind barbell
    if (shockwaveRef.current) {
      const pulseCycle = (t * 0.4) % 1.0;
      const scale = 1.5 + pulseCycle * 4.5;
      shockwaveRef.current.scale.set(scale, scale, 1);
      (shockwaveRef.current.material as THREE.MeshBasicMaterial).opacity =
        (1.0 - pulseCycle) * 0.25;
    }

    // 4. Giant faint outlined "VOLT" text parallax shift
    if (voltTextRef.current) {
      const targetX = state.pointer.x * -0.6;
      const targetY = 1.2 + state.pointer.y * -0.4;
      voltTextRef.current.position.x = THREE.MathUtils.damp(voltTextRef.current.position.x, targetX, 4, delta);
      voltTextRef.current.position.y = THREE.MathUtils.damp(voltTextRef.current.position.y, targetY, 4, delta);
    }
  });

  return (
    <group ref={groupRef}>
      {/* 1. Orbiting Plates Container */}
      <group ref={orbitingPlateGroupRef} position={[0, 0, 0]}>
        {/* Orbiting Plate 1 */}
        <mesh position={[2.6, 0.4, 0]} rotation={[0.4, 0.2, 0.8]}>
          <cylinderGeometry args={[0.55, 0.55, 0.08, 24]} />
          <meshStandardMaterial color="#111116" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Orbiting Plate 2 (Opposite) */}
        <mesh position={[-2.6, -0.4, 0]} rotation={[-0.3, 0.5, -0.6]}>
          <cylinderGeometry args={[0.45, 0.45, 0.07, 24]} />
          <meshStandardMaterial color="#111116" metalness={0.7} roughness={0.3} />
        </mesh>
      </group>

      {/* 2. Floating Additive Glowing Energy Rings */}
      <mesh ref={ring1Ref} position={[0, 0, 0]}>
        <torusGeometry args={[2.2, 0.018, 16, 64]} />
        <meshBasicMaterial
          color="#C6FF00"
          transparent
          opacity={0.45}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh ref={ring2Ref} position={[0, 0, 0]}>
        <torusGeometry args={[1.8, 0.014, 16, 64]} />
        <meshBasicMaterial
          color="#C6FF00"
          transparent
          opacity={0.35}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* 3. Slow Shockwave Pulse Ring in Depth */}
      <mesh ref={shockwaveRef} position={[0, 0, -1.5]}>
        <ringGeometry args={[0.8, 0.95, 48]} />
        <meshBasicMaterial
          color="#C6FF00"
          transparent
          opacity={0.25}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* 4. Giant Faint Outlined "VOLT" Geometry in Depth */}
      <group ref={voltTextRef} position={[0, 1.2, -7]} renderOrder={-5}>
        {/* Rendered as 4 distinct stylized letter wireframe panels */}
        <mesh position={[-3.8, 0, 0]}>
          <boxGeometry args={[1.6, 2.8, 0.02]} />
          <meshBasicMaterial
            color="#C6FF00"
            wireframe
            transparent
            opacity={0.12}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh position={[-1.2, 0, 0]}>
          <cylinderGeometry args={[1.2, 1.2, 0.02, 24]} />
          <meshBasicMaterial
            color="#C6FF00"
            wireframe
            transparent
            opacity={0.10}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh position={[1.2, 0, 0]}>
          <boxGeometry args={[1.4, 2.8, 0.02]} />
          <meshBasicMaterial
            color="#C6FF00"
            wireframe
            transparent
            opacity={0.12}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh position={[3.6, 0, 0]}>
          <boxGeometry args={[1.8, 2.8, 0.02]} />
          <meshBasicMaterial
            color="#C6FF00"
            wireframe
            transparent
            opacity={0.12}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
    </group>
  );
};

