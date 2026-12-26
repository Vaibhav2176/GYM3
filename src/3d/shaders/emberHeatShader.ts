import * as THREE from 'three';

export const EmberHeatShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uHeat: { value: 0.8 },
    uBaseColor: { value: new THREE.Color('#111116') },
    uEmberColor: { value: new THREE.Color('#FF4D1A') },
    uPeakColor: { value: new THREE.Color('#FFC107') },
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
    uniform float uHeat;
    uniform vec3 uBaseColor;
    uniform vec3 uEmberColor;
    uniform vec3 uPeakColor;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(41.1, 289.7))) * 45758.5453);
    }

    float voronoi(vec2 p) {
      vec2 g = floor(p);
      vec2 f = fract(p);
      float res = 8.0;
      for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
          vec2 b = vec2(float(x), float(y));
          vec2 r = b - f + hash(g + b);
          float d = dot(r, r);
          res = min(res, d);
        }
      }
      return sqrt(res);
    }

    void main() {
      // Crackle fissures
      float v1 = voronoi(vUv * 16.0);
      float fissures = 1.0 - smoothstep(0.0, 0.12, v1);

      // Pulsing heat breathing
      float pulse = sin(uTime * 2.5) * 0.2 + 0.8;
      float heatFactor = fissures * uHeat * pulse;

      // Color interpolation: dark cast iron -> ember red -> molten gold
      vec3 col = mix(uBaseColor, uEmberColor, smoothstep(0.1, 0.6, heatFactor));
      col = mix(col, uPeakColor, smoothstep(0.7, 1.2, heatFactor));

      // Rim light for edge definition
      vec3 viewDir = normalize(-vPosition);
      float rim = pow(1.0 - max(dot(viewDir, vNormal), 0.0), 2.5) * 0.4;
      col += uEmberColor * rim * uHeat;

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

