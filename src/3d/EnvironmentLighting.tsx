import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useScrollStore } from '../hooks/useScrollStore';

export const EnvironmentLighting: React.FC = () => {
  const limeLightRef = useRef<THREE.PointLight>(null);
  const emberLightRef = useRef<THREE.PointLight>(null);
  const spotLightRef = useRef<THREE.SpotLight>(null);

  const activeChapter = useScrollStore((s) => s.activeChapter);
  const inTunnel = useScrollStore((s) => s.inTunnel);

  useFrame((state, delta) => {
    // Dynamic lighting shift based on active chapter
    if (limeLightRef.current && emberLightRef.current) {
      if (inTunnel) {
        limeLightRef.current.intensity = THREE.MathUtils.damp(limeLightRef.current.intensity, 6.0, 4, delta);
        emberLightRef.current.intensity = THREE.MathUtils.damp(emberLightRef.current.intensity, 3.0, 4, delta);
      } else if (activeChapter === 0) {
        // Strength: dominant Lime
        limeLightRef.current.intensity = THREE.MathUtils.damp(limeLightRef.current.intensity, 5.0, 4, delta);
        emberLightRef.current.intensity = THREE.MathUtils.damp(emberLightRef.current.intensity, 1.8, 4, delta);
      } else if (activeChapter === 1) {
        // Power: dominant Ember
        limeLightRef.current.intensity = THREE.MathUtils.damp(limeLightRef.current.intensity, 1.5, 4, delta);
        emberLightRef.current.intensity = THREE.MathUtils.damp(emberLightRef.current.intensity, 6.5, 4, delta);
      } else {
        // Endurance: balanced high voltage
        limeLightRef.current.intensity = THREE.MathUtils.damp(limeLightRef.current.intensity, 4.0, 4, delta);
        emberLightRef.current.intensity = THREE.MathUtils.damp(emberLightRef.current.intensity, 4.0, 4, delta);
      }

      // Micro breathing fluctuation in lighting
      const flicker = Math.sin(state.clock.elapsedTime * 6) * 0.15;
      limeLightRef.current.position.y = 2.0 + Math.sin(state.clock.elapsedTime * 1.5) * 0.3;
      limeLightRef.current.intensity += flicker;
    }
  });

  return (
    <>
      {/* Subtle moody ambient fill */}
      <ambientLight intensity={0.35} color="#0E1017" />

      {/* Dramatic Lime Rim Light (Left) */}
      <pointLight
        ref={limeLightRef}
        color="#C6FF00"
        intensity={4.5}
        distance={25}
        position={[-6, 2.5, 2]}
      />

      {/* Dramatic Ember Rim Light (Right) */}
      <pointLight
        ref={emberLightRef}
        color="#FF4D1A"
        intensity={2.5}
        distance={25}
        position={[6, 2.0, -1]}
      />

      {/* Volumetric Top Overhead Key Spotlight */}
      <spotLight
        ref={spotLightRef}
        color="#FFFFFF"
        intensity={2.2}
        position={[0, 9, 3]}
        angle={0.65}
        penumbra={0.9}
        castShadow
      />

      {/* Under-glow lime kicker */}
      <pointLight
        color="#C6FF00"
        intensity={1.2}
        distance={15}
        position={[0, -1.8, 1]}
      />
    </>
  );
};

