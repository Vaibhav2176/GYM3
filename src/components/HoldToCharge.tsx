import React, { useState, useEffect, useRef, useCallback } from 'react';
import { audioEngine } from '../audio/AudioEngine';
import { useScrollStore } from '../hooks/useScrollStore';
import { Zap } from 'lucide-react';

interface ShockwaveWave {
  id: number;
  x: number;
  y: number;
}

export const HoldToCharge: React.FC = () => {
  const [isHolding, setIsHolding] = useState(false);
  const [chargeProgress, setChargeProgress] = useState(0);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [shockwaves, setShockwaves] = useState<ShockwaveWave[]>([]);
  const [showHint, setShowHint] = useState(true);
  const [hasChargedOnce, setHasChargedOnce] = useState(false);

  const holdTimerRef = useRef<number | null>(null);
  const chargeAnimRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const currentPosRef = useRef({ x: 0, y: 0 });
  const triggerBurst = useScrollStore((s) => s.triggerBurst);

  useEffect(() => {
    // Check if user has already discovered the charge mechanic in this session
    if (sessionStorage.getItem('voltforge_charged_once')) {
      setShowHint(false);
      setHasChargedOnce(true);
    }
  }, []);

  const handlePointerDown = useCallback((e: PointerEvent) => {
    // Don't intercept interactive elements
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.closest('button') ||
        target.closest('a') ||
        target.closest('input') ||
        target.closest('select') ||
        target.closest('textarea') ||
        target.closest('.interactive-skip'))
    ) {
      return;
    }

    currentPosRef.current = { x: e.clientX, y: e.clientY };
    setPos({ x: e.clientX, y: e.clientY });

    // 150ms hold gate before engaging charge
    holdTimerRef.current = window.setTimeout(() => {
      setIsHolding(true);
      startTimeRef.current = performance.now();
      audioEngine.startHoldCharge();

      const animateCharge = () => {
        const elapsed = performance.now() - startTimeRef.current;
        // 1.2s to reach 100% full charge
        const progress = Math.min(100, (elapsed / 1200) * 100);
        setChargeProgress(progress);

        if (progress < 100) {
          chargeAnimRef.current = requestAnimationFrame(animateCharge);
        }
      };

      chargeAnimRef.current = requestAnimationFrame(animateCharge);
    }, 150);
  }, []);

  const handlePointerMove = useCallback((e: PointerEvent) => {
    currentPosRef.current = { x: e.clientX, y: e.clientY };
    if (isHolding) {
      setPos({ x: e.clientX, y: e.clientY });
    }
  }, [isHolding]);

  const handlePointerUp = useCallback(() => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    if (chargeAnimRef.current) {
      cancelAnimationFrame(chargeAnimRef.current);
      chargeAnimRef.current = null;
    }

    if (isHolding) {
      setIsHolding(false);
      const finalCharge = chargeProgress;
      setChargeProgress(0);

      const fired = finalCharge >= 60;
      audioEngine.stopHoldCharge(fired);

      if (fired) {
        // Trigger 3D particle blast
        triggerBurst();

        // Spawn expanding shockwave ring
        const newWave: ShockwaveWave = {
          id: Date.now(),
          x: currentPosRef.current.x,
          y: currentPosRef.current.y,
        };
        setShockwaves((prev) => [...prev, newWave]);
        setTimeout(() => {
          setShockwaves((prev) => prev.filter((w) => w.id !== newWave.id));
        }, 1200);

        // Hide hint permanently
        if (!hasChargedOnce) {
          setHasChargedOnce(true);
          setShowHint(false);
          try {
            sessionStorage.setItem('voltforge_charged_once', 'true');
          } catch {
            // ignore
          }
        }
      }
    }
  }, [isHolding, chargeProgress, triggerBurst, hasChargedOnce]);

  useEffect(() => {
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [handlePointerDown, handlePointerMove, handlePointerUp]);

  return (
    <>
      {/* Subtle Hint Near Brand / Top */}
      {showHint && (
        <div className="fixed top-24 left-6 sm:left-12 z-40 pointer-events-none transition-opacity duration-500 opacity-60 hover:opacity-100 flex items-center gap-2 text-[10px] font-mono tracking-widest text-[#C6FF00] bg-[#111116]/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#C6FF00]/30 shadow-[0_0_15px_rgba(198,255,0,0.15)] animate-pulse">
          <Zap size={11} className="fill-[#C6FF00]" />
          <span>HOLD ANYWHERE TO CHARGE VOLTAGE</span>
        </div>
      )}

      {/* Dynamic Cursor Charging HUD */}
      {isHolding && (
        <div
          className="fixed pointer-events-none z-[9998] -translate-x-1/2 -translate-y-1/2"
          style={{ left: pos.x, top: pos.y }}
        >
          {/* Radial Outer Glow */}
          <div
            className="absolute -inset-10 rounded-full transition-all duration-75 pointer-events-none"
            style={{
              background: `radial-gradient(circle, rgba(198, 255, 0, ${
                (chargeProgress / 100) * 0.4
              }) 0%, transparent 70%)`,
              transform: `scale(${1 + (chargeProgress / 100) * 0.5})`,
            }}
          />

          {/* SVG Progress Ring */}
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
            {/* Background Track */}
            <circle
              cx="50"
              cy="50"
              r="40"
              className="stroke-white/15 fill-transparent"
              strokeWidth="4"
            />
            {/* Progress Stroke */}
            <circle
              cx="50"
              cy="50"
              r="40"
              className="stroke-[#C6FF00] fill-transparent transition-all duration-75"
              strokeWidth="5"
              strokeDasharray={2 * Math.PI * 40}
              strokeDashoffset={2 * Math.PI * 40 * (1 - chargeProgress / 100)}
              strokeLinecap="round"
              style={{
                filter: 'drop-shadow(0 0 8px #C6FF00)',
              }}
            />
          </svg>

          {/* Central Percentage & Status */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none">
            <span className="font-mono text-xs font-bold text-[#F4F1EA] drop-shadow-[0_0_6px_rgba(0,0,0,0.8)]">
              {Math.round(chargeProgress)}%
            </span>
            <span
              className={`text-[8px] font-mono tracking-tighter uppercase font-semibold ${
                chargeProgress >= 60 ? 'text-[#C6FF00] animate-pulse' : 'text-[#8A8A93]'
              }`}
            >
              {chargeProgress >= 100 ? 'MAX CHARGE' : chargeProgress >= 60 ? 'ARMED' : 'CHARGING'}
            </span>
          </div>
        </div>
      )}

      {/* Screen-Wide Shockwave Wave Ring Expansions */}
      {shockwaves.map((wave) => (
        <div
          key={wave.id}
          className="fixed pointer-events-none z-[9997] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#C6FF00] animate-shockwave-expand shadow-[0_0_50px_rgba(198,255,0,0.8)]"
          style={{
            left: wave.x,
            top: wave.y,
            width: 80,
            height: 80,
          }}
        />
      ))}
    </>
  );
};

