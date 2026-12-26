import { create } from 'zustand';
import { audioEngine } from '../audio/AudioEngine';

export interface ScrollState {
  progress: number;
  velocity: number;
  direction: 1 | -1;
  activeChapter: number; // 0: Strength, 1: Power, 2: Endurance
  chapterProgress: number; // 0 to 1 inside the pinned chapters section
  inTunnel: boolean;
  tunnelProgress: number;
  preloaderDone: boolean;
  soundEnabled: boolean;
  masterVolume: number;
  musicEnabled: boolean;
  soundChoiceMade: boolean;
  activeProgramIndex: number;
  burstTrigger: number;
  
  setProgress: (progress: number) => void;
  setVelocity: (velocity: number) => void;
  setDirection: (direction: 1 | -1) => void;
  setActiveChapter: (chapter: number) => void;
  setChapterProgress: (progress: number) => void;
  setInTunnel: (inTunnel: boolean) => void;
  setTunnelProgress: (progress: number) => void;
  setPreloaderDone: (done: boolean) => void;
  setSoundEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
  setMasterVolume: (volume: number) => void;
  setMusicEnabled: (enabled: boolean) => void;
  toggleMusic: () => void;
  setSoundChoiceMade: (made: boolean) => void;
  setActiveProgramIndex: (idx: number) => void;
  triggerBurst: () => void;
}

const getStoredSoundPreference = (): boolean => {
  try {
    const val = localStorage.getItem('voltforge_sound_enabled');
    return val === 'true';
  } catch {
    return false;
  }
};

const getStoredChoiceMade = (): boolean => {
  try {
    return localStorage.getItem('voltforge_sound_choice') !== null;
  } catch {
    return false;
  }
};

export const useScrollStore = create<ScrollState>((set) => ({
  progress: 0,
  velocity: 0,
  direction: 1,
  activeChapter: 0,
  chapterProgress: 0,
  inTunnel: false,
  tunnelProgress: 0,
  preloaderDone: false,
  soundEnabled: getStoredSoundPreference(),
  masterVolume: 0.6,
  musicEnabled: false,
  soundChoiceMade: getStoredChoiceMade(),
  activeProgramIndex: 0,
  burstTrigger: 0,

  triggerBurst: () => set((state) => ({ burstTrigger: state.burstTrigger + 1 })),

  setProgress: (progress) => set({ progress }),
  setVelocity: (velocity) => {
    set((state) => {
      audioEngine.updateScroll(velocity, state.direction);
      return { velocity };
    });
  },
  setDirection: (direction) => set({ direction }),
  setActiveChapter: (activeChapter) => {
    set({ activeChapter });
    audioEngine.setMusicChapter(activeChapter);
  },
  setChapterProgress: (chapterProgress) => set({ chapterProgress }),
  setInTunnel: (inTunnel) => set({ inTunnel }),
  setTunnelProgress: (tunnelProgress) => set({ tunnelProgress }),
  setPreloaderDone: (preloaderDone) => set({ preloaderDone }),
  setSoundEnabled: (soundEnabled) => {
    try {
      localStorage.setItem('voltforge_sound_enabled', String(soundEnabled));
      localStorage.setItem('voltforge_sound_choice', 'true');
    } catch {}
    audioEngine.setSoundEnabled(soundEnabled);
    set({ soundEnabled, soundChoiceMade: true });
  },
  toggleSound: () => {
    set((state) => {
      const next = !state.soundEnabled;
      try {
        localStorage.setItem('voltforge_sound_enabled', String(next));
        localStorage.setItem('voltforge_sound_choice', 'true');
      } catch {}
      audioEngine.setSoundEnabled(next);
      return { soundEnabled: next, soundChoiceMade: true };
    });
  },
  setMasterVolume: (masterVolume) => {
    const clamped = Math.max(0, Math.min(1, masterVolume));
    audioEngine.setMasterVolume(clamped);
    set({ masterVolume: clamped });
  },
  setMusicEnabled: (musicEnabled) => {
    audioEngine.setMusicEnabled(musicEnabled);
    set({ musicEnabled });
  },
  toggleMusic: () => {
    set((state) => {
      const next = !state.musicEnabled;
      audioEngine.setMusicEnabled(next);
      return { musicEnabled: next };
    });
  },
  setSoundChoiceMade: (soundChoiceMade) => {
    try {
      localStorage.setItem('voltforge_sound_choice', 'true');
    } catch {}
    set({ soundChoiceMade });
  },
  setActiveProgramIndex: (activeProgramIndex) => {
    set({ activeProgramIndex });
    audioEngine.playProgramCardTick();
  },
}));
