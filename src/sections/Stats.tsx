import React, { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { useAudioCues } from '../hooks/useAudioCues';
import { CONTENT } from '../config/content';

export const Stats: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [counts, setCounts] = useState<number[]>([0, 0, 0, 0]);
  const [hasCompleted, setHasCompleted] = useState(false);
  const { playMechanicalTick, playStatComplete, playHoverTick } = useAudioCues();

  useEffect(() => {
    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top 80%',
        once: true,
        onEnter: () => {
          const targets = CONTENT.stats.map((s) => s.value);
          const obj = { val0: 0, val1: 0, val2: 0, val3: 0 };

          gsap.to(obj, {
            val0: targets[0],
            val1: targets[1],
            val2: targets[2],
            val3: targets[3],
            duration: 1.8,
            ease: 'power2.out',
            onUpdate: () => {
              playMechanicalTick();
              setCounts([
                Math.floor(obj.val0),
                Math.floor(obj.val1),
                Math.floor(obj.val2),
                Math.floor(obj.val3),
              ]);
            },
            onComplete: () => {
              setHasCompleted(true);
              playStatComplete();
            },
          });
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [playMechanicalTick, playStatComplete]);

  return (
    <section
      id="stats"
      ref={containerRef}
      className="relative w-full py-28 px-6 md:px-16 overflow-hidden bg-[#07070A]/85 border-y border-white/10"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Title */}
        <div className="text-center mb-16">
          <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#C6FF00] block mb-2 font-semibold">
            PROVEN TRACK RECORD
          </span>
          <h2 className="font-display text-section-fluid text-[#F4F1EA] tracking-tight">
            PROVEN IN <span className="text-stroke-volt inline-block">NUMBERS</span>
          </h2>
        </div>

        {/* 4 Massive Counter Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 relative z-10">
          {CONTENT.stats.map((stat, i) => (
            <div
              key={i}
              className={`stat-card relative p-6 sm:p-7 md:p-8 rounded-xl bg-[#111116]/90 border backdrop-blur-md transition-all duration-300 hover:scale-[1.02] ${
                hasCompleted
                  ? 'border-[#C6FF00]/50 shadow-[0_0_25px_rgba(198,255,0,0.15)]'
                  : 'border-white/10'
              }`}
            >
              {/* Fluid Non-Wrapping Baseline Stat Row */}
              <div className="stat-number-row mb-3">
                <span className="stat-number text-primary">{counts[i].toLocaleString()}</span>
                {stat.suffix && (
                  <span className="stat-unit">
                    {stat.suffix.trim()}
                  </span>
                )}
              </div>

              {/* Label & Simple Plain Description */}
              <h3 className="font-display text-xl sm:text-2xl text-primary tracking-wide uppercase mb-1">
                {stat.label}
              </h3>
              <p className="text-sm text-secondary font-normal leading-relaxed">
                {stat.desc}
              </p>

              <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-[#C6FF00] opacity-50" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
