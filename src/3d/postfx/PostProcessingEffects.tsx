import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Vignette,
  SMAA,
} from '@react-three/postprocessing';
import { useScrollStore } from '../../hooks/useScrollStore';

// Cast to avoid strict JSX.Element children discrepancy
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Composer = EffectComposer as unknown as React.FC<any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SafeSMAA = SMAA as unknown as React.FC<any>;

export const PostProcessingEffects: React.FC = () => {
  const velocity = useScrollStore((s) => s.velocity);

  // Velocity-driven chromatic aberration offset
  const chromaOffset = useMemo(() => {
    const absVel = Math.abs(velocity);
    const boost = Math.min(absVel * 0.002, 0.004);
    return new THREE.Vector2(0.0005 + boost, 0.0005 + boost);
  }, [velocity]);

  return (
    <Composer disableNormalPass multisampling={0}>
      {/* High-Quality SMAA Anti-Aliasing for crisp geometric edges on metal & text */}
      <SafeSMAA />

      {/* High-Efficiency Mipmap Bloom */}
      <Bloom
        luminanceThreshold={0.25}
        luminanceSmoothing={0.8}
        intensity={1.1}
        mipmapBlur
      />

      {/* Dynamic Velocity Chromatic Aberration */}
      <ChromaticAberration
        offset={chromaOffset}
        radialModulation={false}
        modulationOffset={0.12}
      />

      {/* Dark Luxury Vignette */}
      <Vignette eskil={false} offset={0.28} darkness={0.65} />
    </Composer>
  );
};
