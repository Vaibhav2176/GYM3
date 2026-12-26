import React, { useState, useRef } from 'react';
import { Star, ShieldAlert } from 'lucide-react';
import { useAudioCues } from '../hooks/useAudioCues';
import { CONTENT } from '../config/content';

export const Transformations: React.FC = () => {
  const [sliderPos, setSliderPos] = useState<number>(50); // percentage 0 - 100
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { playClick, startSliderGlide, stopSliderGlide, playHoverTick } = useAudioCues();

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging && e.buttons !== 1) return;
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const percent = (x / rect.width) * 100;
    setSliderPos(percent);
    startSliderGlide(percent);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    handlePointerMove(e);
  };

  const handlePointerUp = () => {
    if (isDragging) {
      stopSliderGlide();
    }
    setIsDragging(false);
  };

  const reviewsRow1 = CONTENT.testimonials.slice(0, 3);
  const reviewsRow2 = CONTENT.testimonials.slice(3, 6);

  return (
    <section
      id="transformations"
      className="relative w-full py-28 overflow-hidden bg-[#07070A]/95 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-16 mb-16 text-center">
        <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#C6FF00] block mb-2 font-semibold">
          {CONTENT.transformationComparison.subtitle}
        </span>
        <h2 className="font-display text-section-fluid text-[#F4F1EA] tracking-tight">
          PROVEN <span className="text-stroke-volt inline-block">RESULTS</span>
        </h2>
      </div>

      {/* Interactive Before / After Slider Component */}
      <div className="max-w-5xl mx-auto px-6 mb-24">
        <div
          ref={containerRef}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative w-full h-[400px] sm:h-[460px] rounded-2xl overflow-hidden select-none cursor-ew-resize border border-white/15 shadow-[0_0_50px_rgba(0,0,0,0.85)] touch-none"
        >
          {/* Layer 1: "After" Layer */}
          <div className="absolute inset-0 bg-[#0F140A] flex flex-col justify-between p-7 sm:p-12">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded bg-[#C6FF00] text-[#07070A] font-display text-xs tracking-widest uppercase font-bold">
                {CONTENT.transformationComparison.afterLabel}
              </span>
              <span className="text-xs font-mono text-[#C6FF00] tracking-wider font-semibold">
                PEAK FORM
              </span>
            </div>

            <div className="max-w-md">
              <div className="font-display text-3xl sm:text-5xl text-primary mb-2">
                FORGED STRENGTH
              </div>
              <p className="text-sm sm:text-base text-secondary font-normal leading-relaxed">
                Noticeable muscle density, fast recovery, and consistent energy all day.
              </p>
            </div>

            {/* Metrics Showcase */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/10">
              {CONTENT.transformationComparison.metrics.map((m, i) => (
                <div key={i}>
                  <div className="text-[11px] font-mono text-muted uppercase font-medium">
                    {m.label}
                  </div>
                  <div className="text-xl sm:text-2xl font-display text-[#C6FF00]">
                    {m.val}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Layer 2: "Before" Layer */}
          <div
            className="absolute inset-0 bg-[#16161C] flex flex-col justify-between p-7 sm:p-12"
            style={{
              clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)`,
            }}
          >
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded bg-white/15 text-secondary font-display text-xs tracking-widest uppercase font-bold">
                {CONTENT.transformationComparison.beforeLabel}
              </span>
              <span className="text-xs font-mono text-muted tracking-wider">
                BASELINE
              </span>
            </div>

            <div className="max-w-md">
              <div className="font-display text-3xl sm:text-5xl text-secondary mb-2">
                STARTING POINT
              </div>
              <p className="text-sm sm:text-base text-secondary font-normal leading-relaxed">
                Sluggish posture, low stamina, and irregular gym routine.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-muted pt-4 border-t border-white/10">
              <ShieldAlert size={14} className="text-[#FF4D1A]" />
              <span>DRAG THE SLIDER TO COMPARE RESULTS</span>
            </div>
          </div>

          {/* Energy Scan-Line Band across divider */}
          <div
            className="absolute top-0 bottom-0 pointer-events-none transition-opacity duration-150"
            style={{
              left: `calc(${sliderPos}% - 40px)`,
              width: '80px',
              background: 'linear-gradient(90deg, transparent 0%, rgba(198, 255, 0, 0.22) 50%, transparent 100%)',
              mixBlendMode: 'screen',
            }}
          />

          {/* Glowing Lime Divider Line */}
          <div
            className="absolute top-0 bottom-0 w-1 bg-[#C6FF00] shadow-[0_0_20px_#C6FF00,0_0_40px_#C6FF00] pointer-events-none"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-[#07070A] border-2 border-[#C6FF00] shadow-[0_0_25px_#C6FF00] flex items-center justify-center">
              <div className="flex items-center gap-0.5 text-[#C6FF00] text-sm font-bold font-mono">
                <span>‹</span>
                <span>›</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Two-Row Infinite Marquee Testimonials */}
      <div className="space-y-6">
        {/* Row 1: Leftward */}
        <div className="flex overflow-hidden group select-none">
          <div className="flex gap-6 animate-[marquee_45s_linear_infinite] group-hover:[animation-play-state:paused] flex-shrink-0">
            {[...reviewsRow1, ...reviewsRow1, ...reviewsRow1].map((item, idx) => (
              <div
                key={idx}
                className="w-[340px] sm:w-[420px] p-6 rounded-xl bg-[#111116] border border-white/10 hover:border-[#C6FF00]/40 backdrop-blur-md flex-shrink-0 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex text-[#C6FF00] gap-0.5">
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <Star key={i} size={15} fill="#C6FF00" />
                    ))}
                  </div>
                  <span className="text-[11px] font-mono tracking-widest text-[#C6FF00] px-2.5 py-0.5 rounded bg-[#C6FF00]/10 border border-[#C6FF00]/30 font-bold">
                    {item.transformation}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-secondary font-normal leading-relaxed mb-4">
                  "{item.quote}"
                </p>

                <div className="flex items-center justify-between text-xs pt-3 border-t border-white/5">
                  <span className="font-display tracking-wider text-primary text-sm">
                    {item.name}
                  </span>
                  <span className="font-mono text-muted">{item.tier}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Row 2: Rightward */}
        <div className="flex overflow-hidden group select-none">
          <div className="flex gap-6 animate-[marqueeReverse_45s_linear_infinite] group-hover:[animation-play-state:paused] flex-shrink-0">
            {[...reviewsRow2, ...reviewsRow2, ...reviewsRow2].map((item, idx) => (
              <div
                key={idx}
                className="w-[340px] sm:w-[420px] p-6 rounded-xl bg-[#111116] border border-white/10 hover:border-[#FF4D1A]/40 backdrop-blur-md flex-shrink-0 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex text-[#FF4D1A] gap-0.5">
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <Star key={i} size={15} fill="#FF4D1A" />
                    ))}
                  </div>
                  <span className="text-[11px] font-mono tracking-widest text-[#FF4D1A] px-2.5 py-0.5 rounded bg-[#FF4D1A]/10 border border-[#FF4D1A]/30 font-bold">
                    {item.transformation}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-secondary font-normal leading-relaxed mb-4">
                  "{item.quote}"
                </p>

                <div className="flex items-center justify-between text-xs pt-3 border-t border-white/5">
                  <span className="font-display tracking-wider text-primary text-sm">
                    {item.name}
                  </span>
                  <span className="font-mono text-muted">{item.tier}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
