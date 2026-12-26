import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { LightningArcShaderMaterial } from '../shaders/lightningArcShader';

interface HexPlateProps {
  scale?: number;
  chargingProgress?: number; // 0 to 1
  isPreloader?: boolean;
}

export const HexPlateLogo3D: React.FC<HexPlateProps> = ({
  scale = 1,
  chargingProgress = 1,
  isPreloader = false,
}) => {
  const meshRef = useRef<THREE.Group>(null);
  const boltRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const shaderMatRef = useRef<THREE.ShaderMaterial>(null);

  // Generate Hexagonal plate shape with bolt cutout
  const { plateGeometry, boltGeometry } = useMemo(() => {
    // 1. Hexagon outer shape
    const hexShape = new THREE.Shape();
    const radius = 2.2;
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3 - Math.PI / 6;
      const x = radius * Math.cos(angle);
      const y = radius * Math.sin(angle);
      if (i === 0) hexShape.moveTo(x, y);
      else hexShape.lineTo(x, y);
    }
    hexShape.closePath();

    // Center circular hole
    const centerHole = new THREE.Path();
    const holeRadius = 0.6;
    centerHole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
    hexShape.holes.push(centerHole);

    const plateGeo = new THREE.ExtrudeGeometry(hexShape, {
      depth: 0.35,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.08,
    });
    plateGeo.center();

    // 2. Lightning bolt geometry
    const boltShape = new THREE.Shape();
    boltShape.moveTo(-0.15, 1.4);
    boltShape.lineTo(0.55, 0.2);
    boltShape.lineTo(0.05, 0.2);
    boltShape.lineTo(0.45, -1.4);
    boltShape.lineTo(-0.35, -0.1);
    boltShape.lineTo(0.1, -0.1);
    boltShape.closePath();

    const boltGeo = new THREE.ExtrudeGeometry(boltShape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.04,
      bevelThickness: 0.04,
    });
    boltGeo.center();

    return { plateGeometry: plateGeo, boltGeometry: boltGeo };
  }, []);

  const plateMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#13131A',
        metalness: 0.92,
        roughness: 0.25,
        wireframe: false,
      }),
    []
  );

  const boltMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#C6FF00',
        emissive: '#C6FF00',
        emissiveIntensity: 1.5,
        metalness: 0.8,
        roughness: 0.1,
      }),
    []
  );

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      ...LightningArcShaderMaterial,
      uniforms: THREE.UniformsUtils.clone(LightningArcShaderMaterial.uniforms),
    });
  }, []);

  useFrame((state, delta) => {
    if (meshRef.current) {
      if (isPreloader) {
        meshRef.current.rotation.z += delta * 1.5;
        meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 2) * 0.25;
      } else {
        meshRef.current.rotation.y += delta * 0.3;
        meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.8) * 0.15;
      }
    }

    if (boltRef.current) {
      // Pulse emission based on charging progress
      const pulse = Math.sin(state.clock.elapsedTime * 8) * 0.3 + 1.2;
      boltMaterial.emissiveIntensity = chargingProgress * 2.5 * pulse;
    }

    if (shaderMaterial) {
      shaderMaterial.uniforms.uTime.value = state.clock.elapsedTime;
      shaderMaterial.uniforms.uIntensity.value = chargingProgress * 3.0;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.8;
    }
  });

  return (
    <group ref={meshRef} scale={scale}>
      {/* Hexagonal Weight Plate */}
      <mesh geometry={plateGeometry} material={plateMaterial} castShadow receiveShadow />

      {/* Lightning Bolt Core */}
      <mesh
        ref={boltRef}
        geometry={boltGeometry}
        material={boltMaterial}
        position={[0, 0, 0.05]}
      />

      {/* Surrounding Electric Arc Ring */}
      <mesh ref={ringRef} position={[0, 0, 0.1]}>
        <ringGeometry args={[2.3, 2.5, 32]} />
        <primitive object={shaderMaterial} ref={shaderMatRef} attach="material" />
      </mesh>

      {/* Inner Rim Accent Ring */}
      <mesh position={[0, 0, 0.2]}>
        <ringGeometry args={[0.62, 0.72, 32]} />
        <meshBasicMaterial color="#C6FF00" transparent opacity={chargingProgress * 0.8} />
      </mesh>
    </group>
  );
};

