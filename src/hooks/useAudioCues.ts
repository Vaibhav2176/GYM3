import { useCallback } from 'react';
import { audioEngine } from '../audio/AudioEngine';
import { useScrollStore } from './useScrollStore';

export function useAudioCues() {
  const soundEnabled = useScrollStore((s) => s.soundEnabled);

  // Global UI
  const playClick = useCallback(() => {
    audioEngine.playClick();
  }, []);

  const playHoverTick = useCallback(() => {
    audioEngine.playHoverTick();
  }, []);

  // Preloader
  const playPreloaderCharge = useCallback((progress: number) => {
    audioEngine.playPreloaderCharge(progress);
  }, []);

  const playPreloaderSlam = useCallback(() => {
    audioEngine.playPreloaderSlam();
  }, []);

  // Hero
  const playHeroHum = useCallback(() => {
    audioEngine.playHeroHum();
  }, []);

  const playLightningCrackle = useCallback(() => {
    audioEngine.playLightningCrackle();
  }, []);

  const playShimmer = useCallback(() => {
    audioEngine.playShimmer();
  }, []);

  // Chapters
  const playChapterTransition = useCallback((chapterIndex: number) => {
    audioEngine.playChapterTransition(chapterIndex);
  }, []);

  // Tunnel
  const playTunnelPass = useCallback(() => {
    audioEngine.playTunnelPass();
  }, []);

  // Programs
  const playProgramCardTick = useCallback(() => {
    audioEngine.playProgramCardTick();
  }, []);

  const playProgramHover = useCallback((type: string) => {
    audioEngine.playProgramHover(type);
  }, []);

  // Stats / Power Numbers
  const playMechanicalTick = useCallback(() => {
    audioEngine.playMechanicalTick();
  }, []);

  const playStatComplete = useCallback(() => {
    audioEngine.playStatComplete();
  }, []);

  // Trainers
  const playLightSweep = useCallback(() => {
    audioEngine.playLightSweep();
  }, []);

  // Transformations
  const startSliderGlide = useCallback((percent: number) => {
    audioEngine.startSliderGlide(percent);
  }, []);

  const stopSliderGlide = useCallback(() => {
    audioEngine.stopSliderGlide();
  }, []);

  // Membership
  const playMetallicHover = useCallback(() => {
    audioEngine.playMetallicHover();
  }, []);

  const playPowerUp = useCallback(() => {
    audioEngine.playPowerUp();
  }, []);

  // Final CTA
  const playFinalSwell = useCallback(() => {
    audioEngine.playFinalSwell();
  }, []);

  const playShockwaveBoom = useCallback(() => {
    audioEngine.playShockwaveBoom();
  }, []);

  const playSuccessChime = useCallback(() => {
    audioEngine.playSuccessChime();
  }, []);

  // Back to Top
  const playBackToTopWhoosh = useCallback(() => {
    audioEngine.playBackToTopWhoosh();
  }, []);

  // Legacy compatibility helpers
  const playBassHit = useCallback(() => {
    audioEngine.playBassHit();
  }, []);

  const playSpark = useCallback(() => {
    audioEngine.playSpark();
  }, []);

  const playWhoosh = useCallback(() => {
    audioEngine.playWhoosh();
  }, []);

  return {
    soundEnabled,
    playClick,
    playHoverTick,
    playPreloaderCharge,
    playPreloaderSlam,
    playHeroHum,
    playLightningCrackle,
    playShimmer,
    playChapterTransition,
    playTunnelPass,
    playProgramCardTick,
    playProgramHover,
    playMechanicalTick,
    playStatComplete,
    playLightSweep,
    startSliderGlide,
    stopSliderGlide,
    playMetallicHover,
    playPowerUp,
    playFinalSwell,
    playShockwaveBoom,
    playSuccessChime,
    playBackToTopWhoosh,
    playBassHit,
    playSpark,
    playWhoosh,
  };
}
