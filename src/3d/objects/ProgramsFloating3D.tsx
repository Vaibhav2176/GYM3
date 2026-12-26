import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useScrollStore } from '../../hooks/useScrollStore';

export const ProgramsFloating3D: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const progress = useScrollStore((s) => s.progress);
  const activeIndex = useScrollStore((s) => s.activeProgramIndex);

  useFrame((state, delta) => {
    // Only visible when in Programs section
    const isProgramsActive = progress >= 0.52 && progress <= 0.74;
    if (groupRef.current) {
      groupRef.current.visible = isProgramsActive;
      if (isProgramsActive) {
        groupRef.current.rotation.y += delta * 0.35;
        groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.7) * 0.12;
        groupRef.current.position.y = 0.2 + Math.sin(state.clock.elapsedTime * 1.2) * 0.15;
      }
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.2, -2.5]}>
      {/* 0. Strength: Dual Calibrated Plates */}
      {activeIndex === 0 && (
        <group>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.15]}>
            <cylinderGeometry args={[1.3, 1.3, 0.16, 32]} />
            <meshStandardMaterial color="#111116" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.15]}>
            <cylinderGeometry args={[1.3, 1.3, 0.16, 32]} />
            <meshStandardMaterial color="#111116" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.3, 0.3, 0.6, 24]} />
            <meshStandardMaterial color="#C6FF00" emissive="#C6FF00" emissiveIntensity={1.5} />
          </mesh>
        </group>
      )}

      {/* 1. HIIT: Floating Energy Orb with Pulsing Rings */}
      {activeIndex === 1 && (
        <group>
          <mesh>
            <sphereGeometry args={[0.8, 24, 24]} />
            <meshStandardMaterial
              color="#FF4D1A"
              emissive="#FF4D1A"
              emissiveIntensity={2.2}
              roughness={0.1}
            />
          </mesh>
          <mesh rotation={[Math.PI / 4, 0, 0]}>
            <torusGeometry args={[1.3, 0.04, 16, 48]} />
            <meshBasicMaterial color="#C6FF00" transparent opacity={0.6} />
          </mesh>
        </group>
      )}

      {/* 2. Boxing: Stylized Metallic Glove Silhouette */}
      {activeIndex === 2 && (
        <group position={[0, -0.3, 0]}>
          <mesh position={[0, 0.4, 0]}>
            <capsuleGeometry args={[0.55, 0.7, 16, 16]} />
            <meshStandardMaterial color="#FF1744" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0.45, 0.25, 0]} rotation={[0, 0, -Math.PI / 4]}>
            <capsuleGeometry args={[0.22, 0.4, 16, 16]} />
            <meshStandardMaterial color="#FF1744" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.3, 0]}>
            <cylinderGeometry args={[0.48, 0.48, 0.4, 24]} />
            <meshStandardMaterial color="#111116" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      )}

      {/* 3. Yoga: Zen Torus Knot */}
      {activeIndex === 3 && (
        <mesh>
          <torusKnotGeometry args={[0.75, 0.22, 64, 16]} />
          <meshStandardMaterial
            color="#76FF03"
            emissive="#76FF03"
            emissiveIntensity={1.2}
            roughness={0.2}
            metalness={0.6}
          />
        </mesh>
      )}

      {/* 4. CrossFit: Competition Kettlebell */}
      {activeIndex === 4 && (
        <group position={[0, -0.2, 0]}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.85, 32, 32]} />
            <meshStandardMaterial color="#15151F" metalness={0.9} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <torusGeometry args={[0.45, 0.1, 16, 32, Math.PI]} />
            <meshStandardMaterial color="#ECEFF1" metalness={0.95} roughness={0.15} />
          </mesh>
        </group>
      )}

      {/* 5. Personal Training: Trophy Hexagon Plate Core */}
      {activeIndex === 5 && (
        <group>
          <mesh rotation={[0, 0, Math.PI / 6]}>
            <cylinderGeometry args={[1.1, 1.1, 0.22, 6]} />
            <meshStandardMaterial
              color="#C6FF00"
              emissive="#C6FF00"
              emissiveIntensity={1.8}
              roughness={0.2}
            />
          </mesh>
          <mesh>
            <octahedronGeometry args={[0.5]} />
            <meshStandardMaterial color="#F4F1EA" metalness={0.95} roughness={0.1} />
          </mesh>
        </group>
      )}
    </group>
  );
};

