import React, { Suspense, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { Scene } from './Scene';
import { PostProcessingEffects } from './postfx/PostProcessingEffects';

export const CanvasContainer: React.FC = () => {
  const [dpr, setDpr] = useState<number>(() => {
    if (typeof window === 'undefined') return 1;
    const isMobile = window.innerWidth < 768;
    return Math.min(window.devicePixelRatio || 1, isMobile ? 1.2 : 1.5);
  });

  const [webGLSupported, setWebGLSupported] = useState<boolean>(true);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setWebGLSupported(false);
      }
    } catch {
      setWebGLSupported(false);
    }

    const onResize = () => {
      const isMobile = window.innerWidth < 768;
      setDpr(Math.min(window.devicePixelRatio || 1, isMobile ? 1.2 : 1.5));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (!webGLSupported) {
    return (
      <div className="fixed inset-0 pointer-events-none z-0 bg-[#07070A] opacity-90" />
    );
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <Canvas
        camera={{ position: [0, 0.4, 4.8], fov: 45, near: 0.1, far: 80 }}
        dpr={dpr}
        gl={{
          antialias: false, // Performance win: PostProcessing FX handles anti-aliasing / smoothing
          alpha: true,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true,
        }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.05;
        }}
      >
        <PerformanceMonitor
          onDecline={() => setDpr((prev) => Math.max(0.85, prev * 0.85))}
          onIncline={() => setDpr((prev) => Math.min(1.5, prev * 1.1))}
        />
        <Suspense fallback={null}>
          <Scene />
          <PostProcessingEffects />
        </Suspense>
      </Canvas>
    </div>
  );
};
