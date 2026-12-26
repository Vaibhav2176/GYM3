import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useScrollStore } from '../hooks/useScrollStore';
import { useQualityStore } from '../hooks/useQualityStore';
import { CameraRig } from './CameraRig';
import { EnvironmentLighting } from './EnvironmentLighting';
import { HexPlateLogo3D } from './objects/HexPlateLogo3D';
import { OlympicBarbell3D } from './objects/OlympicBarbell3D';
import { Kettlebell3D } from './objects/Kettlebell3D';
import { BattleRopes3D } from './objects/BattleRopes3D';
import { CorridorTunnel3D } from './objects/CorridorTunnel3D';
import { ParticleField3D } from './objects/ParticleField3D';
import { GroundReflector3D } from './objects/GroundReflector3D';
import { EnergyFieldBackground3D } from './objects/EnergyFieldBackground3D';
import { LightningStorm3D } from './objects/LightningStorm3D';
import { HeroAtmosphere3D } from './objects/HeroAtmosphere3D';
import { ChapterEnvironments3D } from './objects/ChapterEnvironments3D';
import { ProgramsFloating3D } from './objects/ProgramsFloating3D';
import { StatsHologram3D } from './objects/StatsHologram3D';
import { MembershipFloating3D } from './objects/MembershipFloating3D';

export const Scene: React.FC = () => {
  const { gl, scene, camera } = useThree();
  const progress = useScrollStore((s) => s.progress);
  const activeChapter = useScrollStore((s) => s.activeChapter);
  const inTunnel = useScrollStore((s) => s.inTunnel);
  const config = useQualityStore((s) => s.config);

  // Group references
  const heroGroupRef = useRef<THREE.Group>(null);
  const barbellGroupRef = useRef<THREE.Group>(null);
  const kettlebellGroupRef = useRef<THREE.Group>(null);
  const ropesGroupRef = useRef<THREE.Group>(null);
  const tunnelGroupRef = useRef<THREE.Group>(null);
  const finalLogoGroupRef = useRef<THREE.Group>(null);

  const targetFogColor = useRef(new THREE.Color('#07070A'));

  // Volumetric Fog initialization
  useEffect(() => {
    if (config.enableVolumetricFog) {
      scene.fog = new THREE.FogExp2('#07070A', 0.035);
    } else {
      scene.fog = null;
    }
  }, [scene, config.enableVolumetricFog]);

  // FIX 1: Pre-warm all shaders & geometries at load during preloader
  useEffect(() => {
    try {
      if (barbellGroupRef.current) barbellGroupRef.current.visible = true;
      if (kettlebellGroupRef.current) kettlebellGroupRef.current.visible = true;
      if (ropesGroupRef.current) ropesGroupRef.current.visible = true;
      if (tunnelGroupRef.current) tunnelGroupRef.current.visible = true;
      if (finalLogoGroupRef.current) finalLogoGroupRef.current.visible = true;

      // Compile all shader programs into the WebGL driver ahead of time
      gl.compile(scene, camera);
    } catch {
      // Fallback
    }
  }, [gl, scene, camera]);

  useFrame((_, delta) => {
    // Dynamic Volumetric Fog Color per section
    if (scene.fog && config.enableVolumetricFog) {
      if (inTunnel) {
        targetFogColor.current.set('#090E08');
      } else if (activeChapter === 0) {
        targetFogColor.current.set('#070B06');
      } else if (activeChapter === 1) {
        targetFogColor.current.set('#100705');
      } else if (activeChapter === 2) {
        targetFogColor.current.set('#0B0906');
      } else {
        targetFogColor.current.set('#07070A');
      }
      (scene.fog as THREE.FogExp2).color.lerp(targetFogColor.current, delta * 3);
    }

    // 1. Hero Object (Barbell + Logo)
    const isHeroActive = progress < 0.22;
    if (heroGroupRef.current) {
      heroGroupRef.current.visible = progress < 0.14;
    }
    if (barbellGroupRef.current) {
      const showBarbell = isHeroActive && (progress < 0.14 || activeChapter === 0);
      barbellGroupRef.current.visible = showBarbell;
      if (showBarbell) {
        barbellGroupRef.current.scale.setScalar(
          THREE.MathUtils.damp(barbellGroupRef.current.scale.x, 1, 6, delta)
        );
      }
    }

    // 2. Power Chapter (Kettlebell)
    const showKettlebell = progress >= 0.16 && progress <= 0.36 && activeChapter === 1;
    if (kettlebellGroupRef.current) {
      kettlebellGroupRef.current.visible = showKettlebell;
      if (showKettlebell) {
        kettlebellGroupRef.current.scale.setScalar(
          THREE.MathUtils.damp(kettlebellGroupRef.current.scale.x, 1, 6, delta)
        );
      }
    }

    // 3. Endurance Chapter (Battle Ropes)
    const showRopes = progress >= 0.26 && progress <= 0.45 && activeChapter === 2;
    if (ropesGroupRef.current) {
      ropesGroupRef.current.visible = showRopes;
      if (showRopes) {
        ropesGroupRef.current.scale.setScalar(
          THREE.MathUtils.damp(ropesGroupRef.current.scale.x, 1, 6, delta)
        );
      }
    }

    // 4. Corridor Tunnel
    const showTunnel = progress >= 0.36 && progress <= 0.58;
    if (tunnelGroupRef.current) {
      tunnelGroupRef.current.visible = showTunnel;
    }

    // 5. Final CTA Logo
    const showFinalLogo = progress >= 0.88;
    if (finalLogoGroupRef.current) {
      finalLogoGroupRef.current.visible = showFinalLogo;
      if (showFinalLogo) {
        finalLogoGroupRef.current.scale.setScalar(
          THREE.MathUtils.damp(finalLogoGroupRef.current.scale.x, 1.4, 5, delta)
        );
      }
    }
  });

  return (
    <>
      <CameraRig />
      <EnvironmentLighting />

      {/* Atmospheric Energy Noise Field & Lightning Storm */}
      <EnergyFieldBackground3D />
      <LightningStorm3D />

      {/* Hero Orbiting Plates, Energy Rings, Faint 3D VOLT Text */}
      <HeroAtmosphere3D />

      {/* Chapter Dedicated Environments (Forge Dust, Power Shards, Light Rings) */}
      <ChapterEnvironments3D />

      {/* Programs Dynamic Floating 3D Object Behind Active Card */}
      <ProgramsFloating3D />

      {/* Stats Rotating Energy Ring Hologram & Growing Plate Stack */}
      <StatsHologram3D />

      {/* Membership Floating Tier 3D Objects */}
      <MembershipFloating3D />

      {/* Persistent Atmospheric Particles & Ground Floor */}
      <ParticleField3D />
      <GroundReflector3D />

      {/* Hero & Strength Object: Giant Olympic Barbell */}
      <group ref={barbellGroupRef} position={[0, 0, 0]}>
        <OlympicBarbell3D scale={1.15} />
      </group>

      {/* Hero Floating Hex Plate Logo Accent */}
      <group ref={heroGroupRef} position={[0, 1.4, -0.6]}>
        <HexPlateLogo3D scale={0.75} chargingProgress={1} />
      </group>

      {/* Power Chapter Object: Cast Iron Kettlebell with Heat Fissures */}
      <group ref={kettlebellGroupRef} position={[0.2, 0.1, 0]}>
        <Kettlebell3D scale={1.25} />
      </group>

      {/* Endurance Chapter Object: Heavy Battle Ropes & Dumbbells */}
      <group ref={ropesGroupRef} position={[0, 0.1, 0]}>
        <BattleRopes3D scale={1.1} />
      </group>

      {/* Corridor Tunnel */}
      <group ref={tunnelGroupRef}>
        <CorridorTunnel3D />
      </group>

      {/* Final CTA Full Logo Plate */}
      <group ref={finalLogoGroupRef} position={[0, 0.4, 0]}>
        <HexPlateLogo3D scale={1.4} chargingProgress={1} />
      </group>
    </>
  );
};

