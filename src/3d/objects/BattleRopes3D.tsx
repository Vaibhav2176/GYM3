import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface BattleRopesProps {
  scale?: number;
  opacity?: number;
}

export const BattleRopes3D: React.FC<BattleRopesProps> = ({ scale = 1, opacity = 1 }) => {
  const groupRef = useRef<THREE.Group>(null);
  const leftRopeRef = useRef<THREE.Mesh>(null);
  const rightRopeRef = useRef<THREE.Mesh>(null);

  const length = 5.0;
  const segments = 40;

  // Pre-allocated static geometries with height segments
  const { leftGeo, rightGeo, initialLeftY, initialRightY } = useMemo(() => {
    // Oriented along Z-axis
    const lGeo = new THREE.CylinderGeometry(0.08, 0.08, length, 12, segments);
    lGeo.rotateX(Math.PI / 2);
    const rGeo = new THREE.CylinderGeometry(0.08, 0.08, length, 12, segments);
    rGeo.rotateX(Math.PI / 2);

    const lPos = lGeo.attributes.position.array as Float32Array;
    const rPos = rGeo.attributes.position.array as Float32Array;

    const initLY = new Float32Array(lPos.length);
    const initRY = new Float32Array(rPos.length);
    initLY.set(lPos);
    initRY.set(rPos);

    return { leftGeo: lGeo, rightGeo: rGeo, initialLeftY: initLY, initialRightY: initRY };
  }, []);

  const ropeMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2A2A35',
        roughness: 0.8,
        metalness: 0.1,
        transparent: opacity < 1,
        opacity,
      }),
    [opacity]
  );

  const voltGlowMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#C6FF00',
        emissive: '#C6FF00',
        emissiveIntensity: 1.8,
        roughness: 0.2,
        transparent: opacity < 1,
        opacity,
      }),
    [opacity]
  );

  const hexDumbbellMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#161620',
        metalness: 0.85,
        roughness: 0.35,
        transparent: opacity < 1,
        opacity,
      }),
    [opacity]
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime * 6;

    // Mutate existing pre-allocated vertex buffer in-place (ZERO CPU allocation)
    if (leftRopeRef.current) {
      const posAttr = leftRopeRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const count = posAttr.count;

      for (let i = 0; i < count; i++) {
        const z = initialLeftY[i * 3 + 2];
        const factor = (z + length / 2) / length; // 0 to 1
        const wave = Math.sin(t - factor * 7) * 0.45 * (1 - factor);
        arr[i * 3 + 1] = initialLeftY[i * 3 + 1] + wave;
      }
      posAttr.needsUpdate = true;
    }

    if (rightRopeRef.current) {
      const posAttr = rightRopeRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const count = posAttr.count;

      for (let i = 0; i < count; i++) {
        const z = initialRightY[i * 3 + 2];
        const factor = (z + length / 2) / length;
        const wave = Math.sin(t + Math.PI - factor * 7) * 0.45 * (1 - factor);
        arr[i * 3 + 1] = initialRightY[i * 3 + 1] + wave;
      }
      posAttr.needsUpdate = true;
    }

    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.15;
    }
  });

  return (
    <group ref={groupRef} scale={scale} dispose={null}>
      {/* Dynamic Left Battle Rope */}
      <mesh
        ref={leftRopeRef}
        geometry={leftGeo}
        material={ropeMaterial}
        position={[-0.4, 0, 0]}
      />

      {/* Dynamic Right Battle Rope */}
      <mesh
        ref={rightRopeRef}
        geometry={rightGeo}
        material={ropeMaterial}
        position={[0.4, 0, 0]}
      />

      {/* Steel Anchor Bracket */}
      <mesh position={[0, -0.1, length / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.3, 0.06, 16, 24]} />
        <primitive object={voltGlowMaterial} attach="material" />
      </mesh>

      {/* Hex Dumbbells */}
      {[-1.2, 1.2].map((x, i) => (
        <group key={i} position={[x, -0.6, 0]} rotation={[0, i === 0 ? 0.3 : -0.3, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.06, 0.06, 0.7, 12]} />
            <meshStandardMaterial color="#A4A8B0" metalness={0.9} roughness={0.3} />
          </mesh>
          {[-0.4, 0.4].map((hx, j) => (
            <mesh
              key={j}
              position={[hx, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              material={hexDumbbellMaterial}
            >
              <cylinderGeometry args={[0.32, 0.32, 0.22, 6]} />
            </mesh>
          ))}
          <mesh position={[-0.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.33, 0.33, 0.04, 6]} />
            <primitive object={voltGlowMaterial} attach="material" />
          </mesh>
        </group>
      ))}
    </group>
  );
};
