import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Volume2, VolumeX, Zap } from 'lucide-react';
import { useScrollStore } from '../hooks/useScrollStore';
import { useAudioCues } from '../hooks/useAudioCues';
import { LogoMark } from '../components/LogoMark';
import { CONTENT } from '../config/content';

export const Preloader: React.FC = () => {
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isWiping, setIsWiping] = useState(false);

  const setPreloaderDone = useScrollStore((s) => s.setPreloaderDone);
  const setSoundEnabled = useScrollStore((s) => s.setSoundEnabled);
  const soundEnabled = useScrollStore((s) => s.soundEnabled);

  const { playPreloaderCharge, playPreloaderSlam, playSpark, playClick } = useAudioCues();
  const preloaderRef = useRef<HTMLDivElement>(null);

  const startExperience = useCallback((withSound: boolean) => {
    setSoundEnabled(withSound);
    setHasStarted(true);

    if (withSound) {
      playClick();
      playSpark();
    }

    let current = 0;
    // Fast 1.4s countdown with sound tracking
    const interval = setInterval(() => {
      const increment = current > 85 ? 6 : current > 50 ? 5 : 4;
      current = Math.min(100, current + increment);
      setCount(current);

      if (withSound) {
        playPreloaderCharge(current);
        if (current === 60 || current === 90) {
          playSpark();
        }
      }

      if (current >= 100) {
        clearInterval(interval);
        setIsCompleted(true);
        // Preloader slam sends an expanding shockwave through 3D grid and particles
        useScrollStore.getState().triggerBurst();
        if (withSound) {
          playPreloaderSlam();
        }

        setTimeout(() => {
          setIsWiping(true);
          setTimeout(() => {
            setPreloaderDone(true);
          }, 600);
        }, 200);
      }
    }, 22);
  }, [playClick, playSpark, playPreloaderCharge, playPreloaderSlam, setPreloaderDone, setSoundEnabled]);

  return (
    <div
      ref={preloaderRef}
      className={`fixed inset-0 z-[9990] flex flex-col items-center justify-center bg-[#07070A] transition-all duration-600 ease-[cubic-bezier(0.77,0,0.175,1)] ${
        isWiping ? 'opacity-0 pointer-events-none scale-105' : 'opacity-100'
      }`}
      style={{
        clipPath: isWiping
          ? 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)'
          : 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
      }}
    >
      {/* Background radial voltage glow */}
      <div
        className="absolute w-[500px] h-[500px] rounded-full pointer-events-none transition-all duration-300"
        style={{
          background: `radial-gradient(circle, rgba(198, 255, 0, ${
            hasStarted ? count * 0.0035 : 0.12
          }) 0%, rgba(7, 7, 10, 0) 70%)`,
          transform: `scale(${1 + count * 0.01})`,
        }}
      />

      {/* Charging Hex Plate Logo */}
      <div className="relative mb-6">
        <LogoMark
          size={100}
          className={`transition-all duration-300 ${
            isCompleted
              ? 'scale-120 filter drop-shadow-[0_0_40px_#C6FF00]'
              : hasStarted
              ? 'scale-105 drop-shadow-[0_0_20px_rgba(198,255,0,0.3)]'
              : 'scale-100'
          }`}
        />
      </div>

      {!hasStarted ? (
        /* Initial Sound Choice Gate (Ensures User Gesture & Compliance) */
        <div className="flex flex-col items-center text-center max-w-md px-6 animate-fade-in z-20">
          <span className="font-mono text-xs tracking-[0.25em] text-[#C6FF00] uppercase mb-2 font-bold flex items-center gap-1.5">
            <Zap size={14} className="fill-[#C6FF00]" />
            {CONTENT.brand.name} CINEMATIC AUDIO
          </span>

          <h2 className="font-display text-4xl sm:text-5xl text-[#F4F1EA] tracking-wide mb-3">
            ENTER <span className="text-[#C6FF00]">VOLTFORGE</span>
          </h2>

          <p className="text-secondary text-sm mb-8 max-w-xs leading-relaxed">
            Experience the gym where raw iron meets electric energy with a synthesized soundscape.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center">
            <button
              onClick={() => startExperience(true)}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded bg-[#C6FF00] text-[#07070A] font-display text-sm tracking-wider uppercase font-bold flex items-center justify-center gap-2.5 shadow-[0_0_25px_rgba(198,255,0,0.4)] hover:shadow-[0_0_35px_rgba(198,255,0,0.7)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <Volume2 size={18} className="stroke-[#07070A]" />
              <span>ENTER WITH SOUND</span>
            </button>

            <button
              onClick={() => startExperience(false)}
              className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded bg-[#111116] border border-white/20 text-[#D2D0CA] hover:text-[#F4F1EA] hover:border-white/40 font-display text-sm tracking-wider uppercase font-semibold flex items-center justify-center gap-2 hover:bg-[#1A1A22] active:scale-95 transition-all cursor-pointer"
            >
              <VolumeX size={17} />
              <span>ENTER SILENT</span>
            </button>
          </div>
        </div>
      ) : (
        /* Charging Progress Mode */
        <div className="flex flex-col items-center z-20">
          <div className="flex items-baseline font-display text-7xl md:text-9xl text-[#F4F1EA] tracking-tight">
            <span className="tabular-nums">{count}</span>
            <span className="text-2xl md:text-4xl text-[#C6FF00] ml-2 font-mono">%</span>
          </div>

          <div className="mt-4 flex flex-col items-center space-y-2">
            <div className="w-56 h-1.5 bg-[#1A1A24] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#C6FF00] shadow-[0_0_15px_#C6FF00] transition-all duration-75 ease-out"
                style={{ width: `${count}%` }}
              />
            </div>
            <div className="text-xs font-mono uppercase tracking-[0.25em] text-[#A0A0AA] font-semibold">
              {count < 50 ? 'CHARGING IRON' : count < 95 ? 'POWER READY' : 'FORGE ACTIVE'}
            </div>
          </div>
        </div>
      )}

      {/* White-Lime Flash on Slam */}
      {isCompleted && (
        <div className="absolute inset-0 bg-[#C6FF00] opacity-35 animate-pulse pointer-events-none" />
      )}
    </div>
  );
};
