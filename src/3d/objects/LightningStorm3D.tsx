import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useScrollStore } from '../../hooks/useScrollStore';
import { useQualityStore } from '../../hooks/useQualityStore';
import { audioEngine } from '../../audio/AudioEngine';

export const LightningStorm3D: React.FC = () => {
  const lightRef = useRef<THREE.DirectionalLight>(null);
  const flashPlaneRef = useRef<THREE.Mesh>(null);
  const velocity = useScrollStore((s) => s.velocity);
  const soundEnabled = useScrollStore((s) => s.soundEnabled);
  const config = useQualityStore((s) => s.config);

  const nextFlashTimeRef = useRef<number>(6.0);
  const isFlashingRef = useRef<boolean>(false);
  const flashProgressRef = useRef<number>(0);

  useFrame((state, delta) => {
    if (!config.enableLightningFlashes || config.reducedMotion) {
      if (lightRef.current) lightRef.current.intensity = 0;
      if (flashPlaneRef.current) (flashPlaneRef.current.material as THREE.MeshBasicMaterial).opacity = 0;
      return;
    }

    const t = state.clock.elapsedTime;
    const speed = Math.abs(velocity);

    // Speed accelerates lightning frequency
    if (!isFlashingRef.current && t > nextFlashTimeRef.current) {
      isFlashingRef.current = true;
      flashProgressRef.current = 0;

      // Distant lightning audio cue
      if (soundEnabled) {
        audioEngine.playLightningCrackle();
      }

      // Schedule next flash (2.5s - 5s when scrolling fast, 8s - 14s when idle)
      const interval = speed > 1.2 ? 2.5 + Math.random() * 2.5 : 8.0 + Math.random() * 6.0;
      nextFlashTimeRef.current = t + interval;
    }

    if (isFlashingRef.current) {
      flashProgressRef.current += delta * 12.0; // 0.12s total duration

      // Double-pulse lightning waveform
      const p = flashProgressRef.current;
      let flashIntensity = 0;

      if (p < 0.4) {
        flashIntensity = Math.sin((p / 0.4) * Math.PI) * 7.5;
      } else if (p < 0.6) {
        flashIntensity = 1.0;
      } else if (p < 1.0) {
        flashIntensity = Math.sin(((p - 0.6) / 0.4) * Math.PI) * 11.0;
      } else {
        isFlashingRef.current = false;
        flashIntensity = 0;
      }

      if (lightRef.current) {
        lightRef.current.intensity = flashIntensity;
      }
      if (flashPlaneRef.current) {
        const mat = flashPlaneRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.min(0.22, flashIntensity * 0.02);
      }
    } else {
      if (lightRef.current && lightRef.current.intensity > 0.01) {
        lightRef.current.intensity = THREE.MathUtils.damp(lightRef.current.intensity, 0, 15, delta);
      }
      if (flashPlaneRef.current) {
        const mat = flashPlaneRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = 0;
      }
    }
  });

  return (
    <group>
      {/* Distant lightning flash key light */}
      <directionalLight
        ref={lightRef}
        color="#E4FF9E"
        intensity={0}
        position={[4, 18, -10]}
      />

      {/* Atmospheric sky flash plane far in depth */}
      <mesh ref={flashPlaneRef} position={[0, 4, -16]}>
        <planeGeometry args={[50, 30]} />
        <meshBasicMaterial
          color="#D8FFA0"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};

