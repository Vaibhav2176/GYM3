import React, { useState } from 'react';
import { useScrollStore } from '../hooks/useScrollStore';
import { useAudioCues } from '../hooks/useAudioCues';
import { scrollTo } from '../lib/lenis';

interface ChapterCheckpoint {
  id: string;
  label: string;
  target: string | number;
  progress: number;
}

const CHECKPOINTS: ChapterCheckpoint[] = [
  { id: 'hero', label: 'HERO', target: 0, progress: 0.0 },
  { id: 'strength', label: 'STRENGTH', target: '#chapters', progress: 0.15 },
  { id: 'power', label: 'POWER', target: '#chapters', progress: 0.25 },
  { id: 'endurance', label: 'ENDURANCE', target: '#chapters', progress: 0.35 },
  { id: 'tunnel', label: 'TUNNEL', target: '#tunnel', progress: 0.48 },
  { id: 'programs', label: 'TRACKS', target: '#programs', progress: 0.60 },
  { id: 'stats', label: 'METRICS', target: '#stats', progress: 0.72 },
  { id: 'trainers', label: 'COACHES', target: '#trainers', progress: 0.80 },
  { id: 'membership', label: 'PRICING', target: '#membership', progress: 0.88 },
  { id: 'join', label: 'JOIN', target: '#join', progress: 0.96 },
];

export const VerticalScrollTracker: React.FC = () => {
  const progress = useScrollStore((s) => s.progress);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const { playClick, playHoverTick } = useAudioCues();

  const percent = Math.min(100, Math.max(0, Math.round(progress * 100)));

  return (
    <div
      className="fixed right-2.5 sm:right-5 top-1/2 -translate-y-1/2 z-40 hidden sm:flex flex-col items-center select-none pointer-events-auto"
      aria-label="Scroll Progress and Chapter Navigation"
    >
      {/* Percentage Readout Tag */}
      <div className="font-mono text-[10px] text-[#C6FF00] font-bold tracking-wider mb-2 bg-[#07070A]/85 px-1.5 py-0.5 rounded border border-white/10 backdrop-blur-sm">
        {percent}%
      </div>

      {/* Main Track Frame */}
      <div className="relative w-6 h-56 rounded-full bg-[#111116]/80 border border-white/15 backdrop-blur-md flex flex-col items-center justify-between py-3 shadow-[0_0_20px_rgba(0,0,0,0.8)]">
        {/* Background Vertical Guide Line */}
        <div className="absolute inset-y-3 w-[2px] bg-white/10 rounded-full overflow-hidden">
          {/* Active Liquid Fill Indicator */}
          <div
            className="w-full bg-[#C6FF00] shadow-[0_0_8px_#C6FF00] transition-all duration-75 ease-out"
            style={{ height: `${percent}%` }}
          />
        </div>

        {/* Center Lightning Bolt Glow Icon */}
        <div
          className="absolute pointer-events-none transition-all duration-75 ease-out"
          style={{
            top: `calc(${percent}% * 0.78 + 12px)`,
            transform: 'translateX(0%)',
          }}
        >
          <svg
            width="12"
            height="18"
            viewBox="0 0 24 24"
            fill="#C6FF00"
            className="filter drop-shadow-[0_0_6px_#C6FF00]"
          >
            <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" />
          </svg>
        </div>

        {/* Chapter Clickable Checkpoint Markers */}
        {CHECKPOINTS.map((cp, idx) => {
          const isPassed = progress >= cp.progress;
          const isHovered = hoveredIdx === idx;

          return (
            <div
              key={cp.id}
              onClick={() => {
                playClick();
                if (typeof cp.target === 'number') {
                  scrollTo(cp.target);
                } else {
                  scrollTo(cp.target);
                }
              }}
              onMouseEnter={() => {
                setHoveredIdx(idx);
                playHoverTick();
              }}
              onMouseLeave={() => setHoveredIdx(null)}
              className="relative z-10 w-4 h-4 flex items-center justify-center cursor-pointer group"
            >
              {/* Dot */}
              <span
                className={`w-1.5 h-1.5 rounded-full transition-all duration-200 ${
                  isPassed
                    ? 'bg-[#C6FF00] shadow-[0_0_6px_#C6FF00] scale-110'
                    : 'bg-white/30 group-hover:bg-white group-hover:scale-125'
                }`}
              />

              {/* Tooltip on Hover */}
              {isHovered && (
                <div className="absolute right-7 px-2.5 py-1 rounded bg-[#07070A]/95 border border-[#C6FF00]/50 text-[#F4F1EA] text-[10px] font-mono tracking-widest uppercase whitespace-nowrap shadow-xl pointer-events-none flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C6FF00] animate-pulse" />
                  <span>{cp.label}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

