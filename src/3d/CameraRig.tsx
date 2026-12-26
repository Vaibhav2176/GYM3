import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useScrollStore } from '../hooks/useScrollStore';

export const CameraRig: React.FC = () => {
  const { camera } = useThree();
  const progress = useScrollStore((s) => s.progress);
  const velocity = useScrollStore((s) => s.velocity);
  const inTunnel = useScrollStore((s) => s.inTunnel);

  // Smooth mouse coordinates for parallax
  const mouseTarget = useRef({ x: 0, y: 0 });

  // Camera trajectory spline: defines cinematic camera coordinates along [0, 1] scroll
  const cameraSpline = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.4, 4.8),     // 0.0: Hero view
      new THREE.Vector3(-1.8, 0.2, 4.2),  // 0.15: Strength chapter orbit
      new THREE.Vector3(1.6, -0.2, 3.8),  // 0.25: Power chapter orbit
      new THREE.Vector3(0, 0.5, 4.6),     // 0.35: Endurance chapter
      new THREE.Vector3(0, 0.2, 3.0),     // 0.45: Dive into Tunnel entry
      new THREE.Vector3(0, 0.4, 2.2),     // 0.52: Tunnel corridor center
      new THREE.Vector3(0, 1.2, 6.2),     // 0.62: Programs wide showcase
      new THREE.Vector3(-1.2, 0.6, 5.2),  // 0.72: Stats odometer ring
      new THREE.Vector3(1.2, 0.4, 5.0),   // 0.82: Trainers & Transformations
      new THREE.Vector3(0, 0.8, 6.6),     // 0.92: Membership podium
      new THREE.Vector3(0, 0.2, 5.4),     // 1.00: Final CTA logo reveal
    ]);
  }, []);

  // Look-at trajectory spline
  const lookAtSpline = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),        // Hero
      new THREE.Vector3(-0.4, 0, 0),     // Strength
      new THREE.Vector3(0.3, -0.3, 0),   // Power
      new THREE.Vector3(0, -0.2, 0),     // Endurance
      new THREE.Vector3(0, 0, -5),       // Tunnel entrance look ahead
      new THREE.Vector3(0, 0, -10),      // Tunnel deep corridor
      new THREE.Vector3(0, 0, 0),        // Programs
      new THREE.Vector3(0, 0, 0),        // Stats
      new THREE.Vector3(0, 0, 0),        // Trainers
      new THREE.Vector3(0, 0, 0),        // Membership
      new THREE.Vector3(0, 0, 0),        // Final CTA
    ]);
  }, []);

  const tempCamPos = useMemo(() => new THREE.Vector3(), []);
  const tempLookAt = useMemo(() => new THREE.Vector3(), []);

  // Listen to window mouse move for smooth parallax
  React.useEffect(() => {
    const handlePointerMove = (e: MouseEvent) => {
      mouseTarget.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseTarget.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('mousemove', handlePointerMove);
  }, []);

  useFrame((state, delta) => {
    // Clamped normalized progress [0, 1]
    const p = Math.max(0, Math.min(1, progress));

    // Sample positions from splines
    cameraSpline.getPointAt(p, tempCamPos);
    lookAtSpline.getPointAt(p, tempLookAt);

    // Reading zone damping: keep 3D stable and non-distracting while reading chapters
    const isReadingZone = p >= 0.10 && p <= 0.45;
    const readingDamp = isReadingZone ? 0.45 : 1.0;

    // Mouse parallax offset (subtle, cinematic, stabilized during reading)
    const parallaxX = mouseTarget.current.x * 0.3 * readingDamp;
    const parallaxY = mouseTarget.current.y * 0.18 * readingDamp;

    // Scroll velocity camera shake / dynamic kick
    const shakeIntensity = Math.min(Math.abs(velocity) * 0.04, 0.12) * readingDamp;
    const shakeX = (Math.random() - 0.5) * shakeIntensity;
    const shakeY = (Math.random() - 0.5) * shakeIntensity;

    // Apply position smoothly with damping
    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      tempCamPos.x + parallaxX + shakeX,
      6,
      delta
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      tempCamPos.y + parallaxY + shakeY,
      6,
      delta
    );
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      tempCamPos.z,
      6,
      delta
    );

    // Dynamic FOV warp during fast scroll & tunnel
    if ('fov' in camera) {
      const persCamera = camera as THREE.PerspectiveCamera;
      const targetFov = inTunnel
        ? 60 + Math.min(Math.abs(velocity) * 12, 16)
        : 45 + Math.min(Math.abs(velocity) * 6, 8);
      persCamera.fov = THREE.MathUtils.damp(persCamera.fov, targetFov, 5, delta);
      persCamera.updateProjectionMatrix();
    }

    camera.lookAt(tempLookAt);

    // PHASE 3 WOW BOOST: Subtle camera banking / roll in tunnel corridor
    if (inTunnel) {
      const targetRoll =
        Math.sin(state.clock.elapsedTime * 2.5) * 0.035 -
        mouseTarget.current.x * 0.06 -
        velocity * 0.05;
      camera.rotation.z = THREE.MathUtils.damp(camera.rotation.z, targetRoll, 4, delta);
    }
  });

  return null;
};
