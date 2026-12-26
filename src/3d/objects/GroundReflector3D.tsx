import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useScrollStore } from '../../hooks/useScrollStore';
import { useQualityStore } from '../../hooks/useQualityStore';

export const GroundReflector3D: React.FC = () => {
  const gridRef = useRef<THREE.GridHelper>(null);
  const rippleMeshRef = useRef<THREE.Mesh>(null);
  const velocity = useScrollStore((s) => s.velocity);
  const config = useQualityStore((s) => s.config);

  const scrollOffsetRef = useRef(0);

  useFrame((state, delta) => {
    // 1. Perspective grid scrolls with scroll velocity
    if (gridRef.current) {
      scrollOffsetRef.current += (velocity * 4.0 + 0.15) * delta;
      // Wrap smoothly within grid tile spacing
      gridRef.current.position.z = (scrollOffsetRef.current % 2) - 1;
    }

    // 2. Cursor ripple tracking on the floor plane
    if (rippleMeshRef.current && config.enableGroundRipple) {
      const targetX = state.pointer.x * 7.5;
      const targetZ = -state.pointer.y * 6.0;

      rippleMeshRef.current.position.x = THREE.MathUtils.damp(
        rippleMeshRef.current.position.x,
        targetX,
        8,
        delta
      );
      rippleMeshRef.current.position.z = THREE.MathUtils.damp(
        rippleMeshRef.current.position.z,
        targetZ,
        8,
        delta
      );

      // Subtle breathing pulse scale on cursor ripple
      const pulse = 1.0 + Math.sin(state.clock.elapsedTime * 4) * 0.15;
      rippleMeshRef.current.scale.set(pulse, pulse, pulse);
    }
  });

  return (
    <group position={[0, -2.1, 0]}>
      {/* Dark polished gym industrial rubber/concrete floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[70, 70]} />
        <meshStandardMaterial
          color="#08080C"
          roughness={0.24}
          metalness={0.85}
        />
      </mesh>

      {/* Dynamic scrolling perspective grid floor */}
      <gridHelper
        ref={gridRef}
        args={[60, 30, '#26330E', '#14141E']}
        position={[0, 0.01, 0]}
      />

      {/* Interactive cursor ripple ring on floor */}
      {config.enableGroundRipple && (
        <mesh
          ref={rippleMeshRef}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.03, 0]}
        >
          <ringGeometry args={[0.3, 0.85, 32]} />
          <meshBasicMaterial
            color="#C6FF00"
            transparent
            opacity={0.25}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Central Under-floor voltage ambient ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[2.5, 2.7, 48]} />
        <meshBasicMaterial
          color="#C6FF00"
          transparent
          opacity={0.3}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
};
