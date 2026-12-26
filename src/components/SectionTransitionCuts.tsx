import React, { useEffect, useRef, useState } from 'react';
import { useScrollStore } from '../hooks/useScrollStore';
import { useQualityStore } from '../hooks/useQualityStore';
import { useAudioCues } from '../hooks/useAudioCues';

const BOUNDARIES = [0.12, 0.38, 0.56, 0.70, 0.83, 0.93];

export const SectionTransitionCuts: React.FC = () => {
  const progress = useScrollStore((s) => s.progress);
  const velocity = useScrollStore((s) => s.velocity);
  const soundEnabled = useScrollStore((s) => s.soundEnabled);
  const config = useQualityStore((s) => s.config);
  const { playWhoosh, playSpark } = useAudioCues();

  const [activeTransition, setActiveTransition] = useState<{
    id: number;
    color: string;
  } | null>(null);

  const prevProgressRef = useRef(progress);
  const lastTriggerTimeRef = useRef(0);

  useEffect(() => {
    if (config.reducedMotion) return;

    const prev = prevProgressRef.current;
    const curr = progress;
    prevProgressRef.current = curr;

    const now = performance.now();
    if (now - lastTriggerTimeRef.current < 800) return; // Prevent spam

    // Check if any boundary was crossed in this scroll frame
    for (const b of BOUNDARIES) {
      if ((prev < b && curr >= b) || (prev > b && curr <= b)) {
        lastTriggerTimeRef.current = now;

        const isEmber = b === 0.38 || b === 0.83;
        const color = isEmber ? '#FF4D1A' : '#C6FF00';

        setActiveTransition({ id: now, color });

        if (soundEnabled && Math.abs(velocity) > 0.4) {
          playWhoosh();
          if (Math.abs(velocity) > 1.2) playSpark();
        }

        setTimeout(() => {
          setActiveTransition((current) => (current?.id === now ? null : current));
        }, 380);

        break;
      }
    }
  }, [progress, velocity, soundEnabled, config.reducedMotion, playWhoosh, playSpark]);

  if (!activeTransition || config.reducedMotion) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-30 overflow-hidden">
      {/* 1. Rapid Horizontal Energy Blade Flash Slice */}
      <div
        className="absolute inset-x-0 h-1 top-1/2 -translate-y-1/2 opacity-75 animate-ping"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${activeTransition.color} 50%, transparent 100%)`,
          boxShadow: `0 0 25px ${activeTransition.color}`,
        }}
      />

      {/* 2. Expanding Shockwave Ring Wipe */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="w-[120vw] h-[120vw] rounded-full border-2 border-opacity-40 animate-shockwave-expand pointer-events-none"
          style={{
            borderColor: activeTransition.color,
            boxShadow: `0 0 45px ${activeTransition.color}40`,
          }}
        />
      </div>

      {/* 3. Subtle Vignette Pulse */}
      <div
        className="absolute inset-0 bg-radial-vignette opacity-20 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at center, transparent 40%, ${activeTransition.color}15 100%)`,
        }}
      />
    </div>
  );
};

