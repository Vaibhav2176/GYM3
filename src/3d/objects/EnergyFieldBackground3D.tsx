import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useScrollStore } from '../../hooks/useScrollStore';
import { useQualityStore } from '../../hooks/useQualityStore';

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uVelocity;
  uniform float uOpacity;
  varying vec2 vUv;

  // Optimized Simplex Noise
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187,  // (3.0-sqrt(3.0))/6.0
                        0.366025403784439,  // 0.5*(sqrt(3.0)-1.0)
                       -0.577350269189626,  // -1.0 + 2.0 * C.x
                        0.024390243902439); // 1.0 / 41.0
    vec2 i  = floor(v + dot(v, C.yy) );
    vec2 x0 = v -   i + dot(i, C.xx);
    vec2 i1;
    i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
      + i.x + vec3(0.0, i1.x, 1.0 ));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
    m = m*m ;
    m = m*m ;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  void main() {
    vec2 uv = vUv * 2.2 - vec2(1.1);
    float flowSpeed = uTime * 0.18 + uVelocity * 0.4;
    
    // Multi-octave flowing electric noise
    float n1 = snoise(uv * 1.5 + vec2(flowSpeed * 0.6, -flowSpeed * 0.4));
    float n2 = snoise(uv * 3.0 - vec2(-flowSpeed * 0.3, flowSpeed * 0.5));
    float field = n1 * 0.65 + n2 * 0.35;

    // Dark radial falloff from center so center objects and text are crisp
    float dist = length(uv);
    float vignette = smoothstep(1.5, 0.2, dist);

    // Blend primary & secondary energy colors
    vec3 color = mix(uColorA, uColorB, field * 0.5 + 0.5);
    
    // Very subtle base darkness to maintain high contrast with foreground typography
    float alpha = smoothstep(0.1, 0.8, abs(field)) * vignette * uOpacity;

    gl_FragColor = vec4(color * (1.0 + uVelocity * 0.5), alpha);
  }
`;

export const EnergyFieldBackground3D: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const activeChapter = useScrollStore((s) => s.activeChapter);
  const inTunnel = useScrollStore((s) => s.inTunnel);
  const velocity = useScrollStore((s) => s.velocity);
  const progress = useScrollStore((s) => s.progress);
  const config = useQualityStore((s) => s.config);

  const targetColorA = useRef(new THREE.Color('#C6FF00'));
  const targetColorB = useRef(new THREE.Color('#07070A'));

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color('#C6FF00') },
      uColorB: { value: new THREE.Color('#111116') },
      uVelocity: { value: 0 },
      uOpacity: { value: 0.28 },
    }),
    []
  );

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const mat = meshRef.current.material as THREE.ShaderMaterial;
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uVelocity.value = THREE.MathUtils.damp(
      mat.uniforms.uVelocity.value,
      Math.min(Math.abs(velocity) * 1.2, 3.0),
      5,
      delta
    );

    // Dynamic section color shift
    if (inTunnel || (progress >= 0.38 && progress <= 0.56)) {
      // Tunnel: Cold white-lime
      targetColorA.current.set('#E2FF80');
      targetColorB.current.set('#0A1408');
    } else if (activeChapter === 0 || progress < 0.2) {
      // Strength: Pure Volt Lime
      targetColorA.current.set('#C6FF00');
      targetColorB.current.set('#0E1805');
    } else if (activeChapter === 1) {
      // Power: Ember Forge
      targetColorA.current.set('#FF4D1A');
      targetColorB.current.set('#1A0A05');
    } else if (activeChapter === 2) {
      // Endurance: Lime + Ember hybrid
      targetColorA.current.set('#C6FF00');
      targetColorB.current.set('#FF4D1A');
    } else {
      // Deep industrial noir for lower sections
      targetColorA.current.set('#88CC00');
      targetColorB.current.set('#07070A');
    }

    mat.uniforms.uColorA.value.lerp(targetColorA.current, delta * 3.5);
    mat.uniforms.uColorB.value.lerp(targetColorB.current, delta * 3.5);

    // Scale opacity based on quality tier
    mat.uniforms.uOpacity.value = config.tier === 'low' ? 0.15 : 0.28;
  });

  return (
    <mesh ref={meshRef} position={[0, 0, -14]} renderOrder={-10}>
      <planeGeometry args={[48, 32]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
};

