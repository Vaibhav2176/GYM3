import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { EmberHeatShaderMaterial } from '../shaders/emberHeatShader';

interface KettlebellProps {
  scale?: number;
  opacity?: number;
}

export const Kettlebell3D: React.FC<KettlebellProps> = ({ scale = 1, opacity = 1 }) => {
  const groupRef = useRef<THREE.Group>(null);
  const shaderMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      ...EmberHeatShaderMaterial,
      uniforms: THREE.UniformsUtils.clone(EmberHeatShaderMaterial.uniforms),
    });
  }, []);

  const ironHandleMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#181820',
        metalness: 0.9,
        roughness: 0.35,
        transparent: opacity < 1,
        opacity,
      }),
    [opacity]
  );

  const emberBandMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FF4D1A',
        emissive: '#FF4D1A',
        emissiveIntensity: 2.2,
        roughness: 0.2,
        transparent: opacity < 1,
        opacity,
      }),
    [opacity]
  );

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.4;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.5) * 0.15;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.9) * 0.1;
    }
    if (shaderMat) {
      shaderMat.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <group ref={groupRef} scale={scale} dispose={null}>
      {/* Kettlebell Bell Body with Heat Fissures Shader */}
      <mesh position={[0, -0.4, 0]}>
        <sphereGeometry args={[1.2, 48, 48]} />
        <primitive object={shaderMat} attach="material" />
      </mesh>

      {/* Flat Machined Base Plate */}
      <mesh position={[0, -1.45, 0]}>
        <cylinderGeometry args={[0.7, 0.7, 0.1, 32]} />
        <meshStandardMaterial color="#101016" metalness={0.9} roughness={0.4} />
      </mesh>

      {/* Glowing Ember Identification Color Stripe (e.g. 32kg Red/Ember) */}
      <mesh position={[0, -0.4, 0]}>
        <torusGeometry args={[1.21, 0.05, 16, 64]} />
        <primitive object={emberBandMaterial} attach="material" />
      </mesh>

      {/* Cast Iron Handle Horns (Left & Right) */}
      <mesh position={[-0.55, 0.7, 0]} material={ironHandleMaterial}>
        <cylinderGeometry args={[0.13, 0.15, 0.7, 24]} />
      </mesh>
      <mesh position={[0.55, 0.7, 0]} material={ironHandleMaterial}>
        <cylinderGeometry args={[0.13, 0.15, 0.7, 24]} />
      </mesh>

      {/* Cast Iron Top Horizontal Grip Handle */}
      <mesh
        position={[0, 1.05, 0]}
        material={ironHandleMaterial}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.13, 0.13, 1.25, 32]} />
      </mesh>

      {/* Handle Corner Curved Connectors */}
      <mesh position={[-0.55, 1.05, 0]} material={ironHandleMaterial}>
        <sphereGeometry args={[0.13, 16, 16]} />
      </mesh>
      <mesh position={[0.55, 1.05, 0]} material={ironHandleMaterial}>
        <sphereGeometry args={[0.13, 16, 16]} />
      </mesh>
    </group>
  );
};

