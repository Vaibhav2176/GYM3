import { create } from 'zustand';

export type QualityTier = 'high' | 'medium' | 'low';

export interface QualityConfig {
  tier: QualityTier;
  particleCount: number;
  enableLightningFlashes: boolean;
  enableGroundRipple: boolean;
  enableVolumetricFog: boolean;
  energyShaderScale: number;
  maxDpr: number;
  reducedMotion: boolean;
}

const getInitialTier = (): QualityTier => {
  if (typeof window === 'undefined') return 'medium';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'low';
  
  const isMobile = window.innerWidth < 768;
  const isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;
  const concurrency = navigator.hardwareConcurrency || 4;

  if (isMobile || concurrency <= 4) return 'low';
  if (isTablet || concurrency <= 6) return 'medium';
  return 'high';
};

const getTierConfig = (tier: QualityTier, reducedMotion: boolean): QualityConfig => {
  if (reducedMotion) {
    return {
      tier: 'low',
      particleCount: 250,
      enableLightningFlashes: false,
      enableGroundRipple: false,
      enableVolumetricFog: false,
      energyShaderScale: 0.5,
      maxDpr: 1.0,
      reducedMotion: true,
    };
  }

  switch (tier) {
    case 'low':
      return {
        tier: 'low',
        particleCount: 350,
        enableLightningFlashes: false,
        enableGroundRipple: false,
        enableVolumetricFog: false,
        energyShaderScale: 0.5,
        maxDpr: 1.0,
        reducedMotion: false,
      };
    case 'medium':
      return {
        tier: 'medium',
        particleCount: 750,
        enableLightningFlashes: true,
        enableGroundRipple: true,
        enableVolumetricFog: true,
        energyShaderScale: 0.75,
        maxDpr: 1.25,
        reducedMotion: false,
      };
    case 'high':
    default:
      return {
        tier: 'high',
        particleCount: 1600,
        enableLightningFlashes: true,
        enableGroundRipple: true,
        enableVolumetricFog: true,
        energyShaderScale: 1.0,
        maxDpr: 1.5,
        reducedMotion: false,
      };
  }
};

interface QualityState {
  config: QualityConfig;
  setTier: (tier: QualityTier) => void;
  degradeTier: () => void;
  upgradeTier: () => void;
}

const initialTier = getInitialTier();
const initialReduced = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;

export const useQualityStore = create<QualityState>((set) => ({
  config: getTierConfig(initialTier, initialReduced),
  setTier: (tier) =>
    set((state) => ({
      config: getTierConfig(tier, state.config.reducedMotion),
    })),
  degradeTier: () =>
    set((state) => {
      const nextTier: QualityTier =
        state.config.tier === 'high' ? 'medium' : 'low';
      return { config: getTierConfig(nextTier, state.config.reducedMotion) };
    }),
  upgradeTier: () =>
    set((state) => {
      const nextTier: QualityTier =
        state.config.tier === 'low' ? 'medium' : 'high';
      return { config: getTierConfig(nextTier, state.config.reducedMotion) };
    }),
}));

