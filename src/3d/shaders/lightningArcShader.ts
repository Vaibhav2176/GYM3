import * as THREE from 'three';

export const LightningArcShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#C6FF00') },
    uIntensity: { value: 2.0 },
    uSpeed: { value: 4.0 },
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uColor;
    uniform float uIntensity;
    uniform float uSpeed;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    // Simplex noise approximation
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    void main() {
      float t = uTime * uSpeed;
      // Multi-frequency noise for erratic lightning bolt feel
      float n1 = noise(vec2(vUv.x * 20.0 + t * 2.0, vUv.y * 30.0 - t));
      float n2 = noise(vec2(vUv.x * 40.0 - t * 3.0, vUv.y * 60.0 + t * 2.0));
      float arc = pow(abs(n1 - 0.5) + abs(n2 - 0.5), 1.5);
      
      float intensity = smoothstep(0.4, 0.05, arc) * uIntensity;
      
      // Edge rim glow
      vec3 viewDir = normalize(-vPosition);
      float rim = 1.0 - max(dot(viewDir, vNormal), 0.0);
      rim = pow(rim, 3.0) * 0.8;

      vec3 finalColor = uColor * (intensity + rim);
      gl_FragColor = vec4(finalColor, clamp(intensity + rim * 0.6, 0.0, 1.0));
    }
  `,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
};

