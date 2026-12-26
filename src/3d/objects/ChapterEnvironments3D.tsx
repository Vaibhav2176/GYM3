import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useScrollStore } from '../../hooks/useScrollStore';
import { useQualityStore } from '../../hooks/useQualityStore';

export const ChapterEnvironments3D: React.FC = () => {
  const activeChapter = useScrollStore((s) => s.activeChapter);
  const progress = useScrollStore((s) => s.progress);
  const config = useQualityStore((s) => s.config);

  const containerRef = useRef<THREE.Group>(null);
  const shardsGroupRef = useRef<THREE.Group>(null);
  const enduranceRingsRef = useRef<THREE.Group>(null);
  const dissolveParticlesRef = useRef<THREE.Points>(null);

  const dissolveProgressRef = useRef<number>(0);
  const prevChapterRef = useRef<number>(activeChapter);

  // Trigger dissolve burst on chapter change
  useEffect(() => {
    if (activeChapter !== prevChapterRef.current) {
      prevChapterRef.current = activeChapter;
      dissolveProgressRef.current = 1.0;
    }
  }, [activeChapter]);

  // Procedural flying metal shards for Chapter 1 (Power)
  const shards = useMemo(() => {
    return Array.from({ length: 18 }).map(() => ({
      pos: new THREE.Vector3(
        (Math.random() - 0.5) * 4,
        (Math.random() - 0.5) * 3,
        (Math.random() - 0.5) * 3
      ),
      rot: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0),
      rotSpeed: new THREE.Vector3(
        (Math.random() - 0.5) * 3,
        (Math.random() - 0.5) * 3,
        (Math.random() - 0.5) * 3
      ),
      scale: 0.12 + Math.random() * 0.18,
    }));
  }, []);

  // Dissolve particle buffer
  const dissolveGeo = useMemo(() => {
    const pCount = 200;
    const pos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const radius = 1.2 + Math.random() * 0.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = radius * Math.cos(phi);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  useFrame((state, delta) => {
    const isChaptersActive = progress >= 0.10 && progress <= 0.46;
    if (containerRef.current) {
      containerRef.current.visible = isChaptersActive;
    }
    if (!isChaptersActive) return;

    const t = state.clock.elapsedTime;

    // 1. Shards animation (Power Chapter)
    if (shardsGroupRef.current) {
      shardsGroupRef.current.visible = activeChapter === 1;
      if (activeChapter === 1) {
        shardsGroupRef.current.children.forEach((child, i) => {
          const shard = shards[i];
          child.rotation.x += shard.rotSpeed.x * delta;
          child.rotation.y += shard.rotSpeed.y * delta;
          child.position.y += Math.sin(t * 2 + i) * 0.003;
        });
      }
    }

    // 2. Pulsing Rhythmic Light Rings (Endurance Chapter)
    if (enduranceRingsRef.current) {
      enduranceRingsRef.current.visible = activeChapter === 2;
      if (activeChapter === 2) {
        enduranceRingsRef.current.children.forEach((ringMesh, idx) => {
          const pulse = (t * 2.5 + idx * 0.3) % 1.0;
          const s = 1.0 + pulse * 2.4;
          ringMesh.scale.set(s, s, s);
          (ringMesh as THREE.Mesh).rotation.z = t * 0.5;
          const mat = (ringMesh as THREE.Mesh).material as THREE.MeshBasicMaterial;
          mat.opacity = (1.0 - pulse) * 0.38;
        });
      }
    }

    // 3. Particle Dissolve Transition
    if (dissolveParticlesRef.current) {
      if (dissolveProgressRef.current > 0.01) {
        dissolveProgressRef.current = THREE.MathUtils.damp(
          dissolveProgressRef.current,
          0,
          3.5,
          delta
        );
        dissolveParticlesRef.current.visible = true;
        const s = 1.0 + (1.0 - dissolveProgressRef.current) * 1.8;
        dissolveParticlesRef.current.scale.set(s, s, s);
        (dissolveParticlesRef.current.material as THREE.PointsMaterial).opacity =
          dissolveProgressRef.current * 0.8;
      } else {
        dissolveParticlesRef.current.visible = false;
      }
    }
  });

  return (
    <group ref={containerRef}>
      {/* Power Chapter: Floating Metal Shards */}
      <group ref={shardsGroupRef} position={[0.2, 0.2, 0]}>
        {shards.map((s, idx) => (
          <mesh
            key={idx}
            position={s.pos}
            rotation={s.rot}
            scale={s.scale}
          >
            <tetrahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#FF4D1A"
              emissive="#FF2200"
              emissiveIntensity={1.4}
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>

      {/* Endurance Chapter: Rhythmic Expanding Light Rings */}
      <group ref={enduranceRingsRef} position={[0, 0.1, 0]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.5, 1.6, 36]} />
            <meshBasicMaterial
              color="#C6FF00"
              transparent
              opacity={0.3}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* Chapter Transition Particle Dissolve Shell */}
      <points ref={dissolveParticlesRef} geometry={dissolveGeo} position={[0, 0.2, 0]}>
        <pointsMaterial
          size={0.09}
          color="#C6FF00"
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
};

