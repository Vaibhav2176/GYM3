import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useScrollStore } from '../../hooks/useScrollStore';
import { LightningArcShaderMaterial } from '../shaders/lightningArcShader';

interface BarbellProps {
  opacity?: number;
  scale?: number;
}

export const OlympicBarbell3D: React.FC<BarbellProps> = ({ opacity = 1, scale = 1 }) => {
  const groupRef = useRef<THREE.Group>(null);
  const lightningMeshRef = useRef<THREE.Mesh>(null);
  const velocity = useScrollStore((s) => s.velocity);

  const shaderMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      ...LightningArcShaderMaterial,
      uniforms: THREE.UniformsUtils.clone(LightningArcShaderMaterial.uniforms),
    });
  }, []);

  // Brushed steel material for barbell shaft
  const steelMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#D4D8DD',
        metalness: 0.95,
        roughness: 0.22,
        transparent: opacity < 1,
        opacity,
      }),
    [opacity]
  );

  const knurlMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#7B828C',
        metalness: 0.88,
        roughness: 0.55,
        transparent: opacity < 1,
        opacity,
      }),
    [opacity]
  );

  const plateMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#121217',
        metalness: 0.45,
        roughness: 0.35,
        transparent: opacity < 1,
        opacity,
      }),
    [opacity]
  );

  const voltRimMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#C6FF00',
        emissive: '#C6FF00',
        emissiveIntensity: 1.6,
        roughness: 0.2,
        transparent: opacity < 1,
        opacity,
      }),
    [opacity]
  );

  const sleeveMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ECEFF1',
        metalness: 0.98,
        roughness: 0.12,
        transparent: opacity < 1,
        opacity,
      }),
    [opacity]
  );

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.2) * 0.1;
      groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.7) * 0.04;
    }

    if (shaderMat) {
      shaderMat.uniforms.uTime.value = state.clock.elapsedTime;
      // PHASE 3 WOW BOOST: Lightning intensity reacts directly to scroll velocity!
      const velocityBoost = Math.min(Math.abs(velocity) * 12.0, 4.0);
      const periodicBurst = Math.sin(state.clock.elapsedTime * 4) > 0.6 ? 2.5 : 0.8;
      shaderMat.uniforms.uIntensity.value = periodicBurst + velocityBoost;
    }
  });

  return (
    <group ref={groupRef} scale={scale} dispose={null}>
      {/* Central 28mm Olympic Shaft */}
      <mesh material={steelMaterial} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.07, 5.8, 24]} />
      </mesh>

      {/* Knurled Grip Bands */}
      {[-1.3, -0.6, 0.6, 1.3].map((x, i) => (
        <mesh
          key={i}
          position={[x, 0, 0]}
          material={knurlMaterial}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.072, 0.072, 0.5, 24]} />
        </mesh>
      ))}

      {/* Rotating Sleeves (Left & Right) */}
      {[-2.5, 2.5].map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh material={sleeveMaterial} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.13, 0.13, 1.4, 24]} />
          </mesh>

          <mesh
            position={[x < 0 ? 0.65 : -0.65, 0, 0]}
            material={steelMaterial}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.22, 0.22, 0.08, 24]} />
          </mesh>

          {[0, 0.18].map((offset, j) => {
            const posX = x < 0 ? 0.45 - offset : -0.45 + offset;
            return (
              <group key={j} position={[posX, 0, 0]}>
                <mesh material={plateMaterial} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[1.1, 1.1, 0.14, 32]} />
                </mesh>

                <mesh material={voltRimMaterial} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[1.12, 1.12, 0.03, 32]} />
                </mesh>

                <mesh material={sleeveMaterial} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.3, 0.3, 0.15, 24]} />
                </mesh>
              </group>
            );
          })}

          <mesh
            position={[x < 0 ? -0.1 : 0.1, 0, 0]}
            material={voltRimMaterial}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.18, 0.18, 0.1, 24]} />
          </mesh>
        </group>
      ))}

      {/* Electric Arc Cylinder jumping across the steel bar */}
      <mesh
        ref={lightningMeshRef}
        rotation={[0, 0, Math.PI / 2]}
        position={[0, 0.02, 0]}
      >
        <cylinderGeometry args={[0.11, 0.11, 4.4, 18]} />
        <primitive object={shaderMat} attach="material" />
      </mesh>
    </group>
  );
};
