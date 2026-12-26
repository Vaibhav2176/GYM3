/**
 * VOLTFORGE 3D ASSETS CONFIGURATION
 * 
 * Default mode: PROCEDURAL = true (Three.js custom geometries, materials, shaders).
 * Zero external downloads required.
 * 
 * To swap in real glTF / .glb models:
 * 1. Place your .glb files in /public/models/
 * 2. Set 'useCustomGlb: true' below and point to the corresponding path.
 */

export interface ModelAssetConfig {
  useCustomGlb: boolean;
  glbPath?: string;
  scale?: [number, number, number];
  rotation?: [number, number, number];
  positionOffset?: [number, number, number];
}

export const MODELS_CONFIG = {
  // Master switch: if false, procedural geometries are always used
  preferProcedural: true,

  heroBarbell: {
    useCustomGlb: false,
    glbPath: "/models/barbell.glb",
    scale: [1, 1, 1],
    positionOffset: [0, 0, 0]
  } as ModelAssetConfig,

  hexPlateLogo: {
    useCustomGlb: false,
    glbPath: "/models/hex_plate_logo.glb",
    scale: [1.2, 1.2, 1.2],
    positionOffset: [0, 0, 0]
  } as ModelAssetConfig,

  kettlebell: {
    useCustomGlb: false,
    glbPath: "/models/kettlebell.glb",
    scale: [1, 1, 1],
    positionOffset: [0, 0, 0]
  } as ModelAssetConfig,

  battleRopes: {
    useCustomGlb: false,
    glbPath: "/models/battle_ropes.glb",
    scale: [1, 1, 1],
    positionOffset: [0, 0, 0]
  } as ModelAssetConfig,

  corridorRack: {
    useCustomGlb: false,
    glbPath: "/models/power_rack.glb",
    scale: [1, 1, 1],
    positionOffset: [0, 0, 0]
  } as ModelAssetConfig
};

