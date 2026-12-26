import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useScrollStore } from '../../hooks/useScrollStore';
import { useQualityStore } from '../../hooks/useQualityStore';

export const CorridorTunnel3D: React.FC = () => {
  const tunnelGroupRef = useRef<THREE.Group>(null);
  const velocity = useScrollStore((s) => s.velocity);
  const inTunnel = useScrollStore((s) => s.inTunnel);
  const config = useQualityStore((s) => s.config);

  const numSegments = 16;
  const segmentSpacing = 4.5;
  const totalLength = numSegments * segmentSpacing;

  const rackMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0E0E14',
        metalness: 0.95,
        roughness: 0.35,
      }),
    []
  );

  const neonVoltMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#C6FF00',
        emissive: '#C6FF00',
        emissiveIntensity: 3.2,
        roughness: 0.1,
      }),
    []
  );

  const neonEmberMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FF4D1A',
        emissive: '#FF4D1A',
        emissiveIntensity: 2.8,
        roughness: 0.1,
      }),
    []
  );

  // Instanced speed streak lines running down the corridor
  const speedLinesCount = config.tier === 'low' ? 30 : 70;
  const speedLinesGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(speedLinesCount * 6);
    for (let i = 0; i < speedLinesCount; i++) {
      const x = (Math.random() - 0.5) * 8;
      const y = (Math.random() - 0.5) * 5 + 1;
      const z = Math.random() * totalLength - totalLength / 2;
      const len = Math.random() * 3 + 1.5;
      positions[i * 6] = x;
      positions[i * 6 + 1] = y;
      positions[i * 6 + 2] = z;
      positions[i * 6 + 3] = x;
      positions[i * 6 + 4] = y;
      positions[i * 6 + 5] = z + len;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [speedLinesCount, totalLength]);

  useFrame((state, delta) => {
    if (!tunnelGroupRef.current) return;

    // Movement speed accelerates when scrolling through tunnel
    const scrollBoost = Math.abs(velocity) * 26.0;
    const baseSpeed = inTunnel ? 8.5 : 1.5;
    const moveZ = (baseSpeed + scrollBoost) * delta;

    tunnelGroupRef.current.position.z += moveZ;

    // Seamless loop wrap-around
    if (tunnelGroupRef.current.position.z > segmentSpacing) {
      tunnelGroupRef.current.position.z -= segmentSpacing;
    }
  });

  return (
    <group ref={tunnelGroupRef} position={[0, -0.5, 0]}>
      {/* Repeating Archways & Power Rack Silhouettes */}
      {Array.from({ length: numSegments }).map((_, idx) => {
        const z = -idx * segmentSpacing;
        const isEmber = idx % 4 === 0;

        return (
          <group key={idx} position={[0, 0, z]}>
            {/* Arched Structural Rib Top */}
            <mesh position={[0, 4.4, 0]} material={rackMaterial}>
              <boxGeometry args={[5.2, 0.22, 0.35]} />
            </mesh>

            {/* Left Angled Chamfer Truss */}
            <mesh position={[-2.7, 4.0, 0]} rotation={[0, 0, Math.PI / 4]} material={rackMaterial}>
              <boxGeometry args={[0.2, 0.8, 0.25]} />
            </mesh>

            {/* Right Angled Chamfer Truss */}
            <mesh position={[2.7, 4.0, 0]} rotation={[0, 0, -Math.PI / 4]} material={rackMaterial}>
              <boxGeometry args={[0.2, 0.8, 0.25]} />
            </mesh>

            {/* Overhead Geometric Neon Light Bar */}
            <mesh position={[0, 4.25, 0]}>
              <boxGeometry args={[4.6, 0.08, 0.25]} />
              <primitive object={isEmber ? neonEmberMaterial : neonVoltMaterial} attach="material" />
            </mesh>

            {/* Hanging Downward Volumetric Light Beam */}
            {inTunnel && idx % 2 === 0 && (
              <mesh position={[0, 2.0, 0]}>
                <cylinderGeometry args={[0.3, 1.8, 4.2, 16, 1, true]} />
                <meshBasicMaterial
                  color={isEmber ? '#FF4D1A' : '#C6FF00'}
                  transparent
                  opacity={0.06}
                  blending={THREE.AdditiveBlending}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
            )}

            {/* Left Wall Power Rack Uprights */}
            <group position={[-3.2, 1.8, 0]}>
              <mesh position={[-0.4, 0, -0.4]} material={rackMaterial}>
                <boxGeometry args={[0.2, 4.2, 0.2]} />
              </mesh>
              <mesh position={[-0.4, 0, 0.4]} material={rackMaterial}>
                <boxGeometry args={[0.2, 4.2, 0.2]} />
              </mesh>
              <mesh position={[-0.4, 2.0, 0]} material={rackMaterial}>
                <boxGeometry args={[0.2, 0.2, 1.0]} />
              </mesh>
              {/* Vertical Hanging Light Bar */}
              <mesh position={[-0.28, 0, -0.4]}>
                <boxGeometry args={[0.04, 3.8, 0.04]} />
                <primitive object={neonVoltMaterial} attach="material" />
              </mesh>
            </group>

            {/* Right Wall Power Rack Uprights */}
            <group position={[3.2, 1.8, 0]}>
              <mesh position={[0.4, 0, -0.4]} material={rackMaterial}>
                <boxGeometry args={[0.2, 4.2, 0.2]} />
              </mesh>
              <mesh position={[0.4, 0, 0.4]} material={rackMaterial}>
                <boxGeometry args={[0.2, 4.2, 0.2]} />
              </mesh>
              <mesh position={[0.4, 2.0, 0]} material={rackMaterial}>
                <boxGeometry args={[0.2, 0.2, 1.0]} />
              </mesh>
              {/* Vertical Hanging Light Bar */}
              <mesh position={[0.28, 0, -0.4]}>
                <boxGeometry args={[0.04, 3.8, 0.04]} />
                <primitive object={neonVoltMaterial} attach="material" />
              </mesh>
            </group>

            {/* Floor Neon Guide Lines (Left & Right) */}
            <mesh position={[-2.4, -0.28, 0]}>
              <boxGeometry args={[0.08, 0.02, segmentSpacing]} />
              <primitive object={neonVoltMaterial} attach="material" />
            </mesh>
            <mesh position={[2.4, -0.28, 0]}>
              <boxGeometry args={[0.08, 0.02, segmentSpacing]} />
              <primitive object={neonVoltMaterial} attach="material" />
            </mesh>
          </group>
        );
      })}

      {/* High-Speed Streaks */}
      <lineSegments geometry={speedLinesGeo}>
        <lineBasicMaterial
          color="#C6FF00"
          transparent
          opacity={inTunnel ? 0.65 : 0.18}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  );
};
