import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useScrollStore } from '../../hooks/useScrollStore';
import { useQualityStore } from '../../hooks/useQualityStore';

export const ParticleField3D: React.FC = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const velocity = useScrollStore((s) => s.velocity);
  const activeChapter = useScrollStore((s) => s.activeChapter);
  const burstTrigger = useScrollStore((s) => s.burstTrigger);
  const config = useQualityStore((s) => s.config);

  const burstEnergyRef = useRef<number>(0);
  const prevChapterRef = useRef<number>(0);

  // Scaled by quality tier: High = 1600, Medium = 750, Low = 350
  const count = config.particleCount;

  // Detect chapter change or hold-to-charge release and trigger burst of ember sparks
  useEffect(() => {
    if (activeChapter !== prevChapterRef.current) {
      prevChapterRef.current = activeChapter;
      burstEnergyRef.current = 2.5;
    }
  }, [activeChapter]);

  useEffect(() => {
    if (burstTrigger > 0) {
      burstEnergyRef.current = 4.2;
    }
  }, [burstTrigger]);

  const [positions, colors, velocities] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);

    const voltColor = new THREE.Color('#C6FF00');
    const emberColor = new THREE.Color('#FF4D1A');
    const chalkColor = new THREE.Color('#E0E0E8');

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 24;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14 + 1;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 32;

      vel[i * 3] = (Math.random() - 0.5) * 0.02;
      vel[i * 3 + 1] = Math.random() * 0.025 + 0.006;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.02;

      const r = Math.random();
      let chosenColor = chalkColor;
      if (r > 0.78) chosenColor = emberColor;
      else if (r > 0.52) chosenColor = voltColor;

      col[i * 3] = chosenColor.r;
      col[i * 3 + 1] = chosenColor.g;
      col[i * 3 + 2] = chosenColor.b;
    }

    return [pos, col, vel];
  }, [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [positions, colors]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const posArray = posAttr.array as Float32Array;

    // Decay burst energy smoothly
    if (burstEnergyRef.current > 0.01) {
      burstEnergyRef.current = THREE.MathUtils.damp(burstEnergyRef.current, 0, 4, delta);
    }

    const velBoost = Math.abs(velocity) * 6.0 + burstEnergyRef.current * 8.0;

    // Projected mouse cursor in 3D for soft particle repulsion
    const mouseX = state.pointer.x * 7.0;
    const mouseY = state.pointer.y * 4.0;

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      const px = posArray[idx];
      const py = posArray[idx + 1];
      const pz = posArray[idx + 2];

      // Vertical rise + drift
      posArray[idx + 1] += (velocities[idx + 1] + velBoost * 0.008) * (delta * 60);
      posArray[idx] += Math.sin(state.clock.elapsedTime * 0.8 + i) * 0.004;

      // Cursor Repulsion: particles part away from mouse
      if (!config.reducedMotion) {
        const dx = px - mouseX;
        const dy = py - mouseY;
        const distSq = dx * dx + dy * dy;
        const radiusSq = 5.0; // Repulsion radius ~2.2 units

        if (distSq < radiusSq && distSq > 0.001) {
          const dist = Math.sqrt(distSq);
          const force = (1.0 - dist / 2.24) * 0.06;
          posArray[idx] += (dx / dist) * force;
          posArray[idx + 1] += (dy / dist) * force;
        }
      }

      // Recycle particles at top
      if (posArray[idx + 1] > 8.5) {
        posArray[idx + 1] = -5.0;
        posArray[idx] = (Math.random() - 0.5) * 24;
        posArray[idx + 2] = (Math.random() - 0.5) * 32;
      }
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.075}
        vertexColors
        transparent
        opacity={0.75}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};
