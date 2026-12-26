import React, { useRef, useState } from 'react';
import { ShieldCheck, Dumbbell, Zap, Flame, Compass } from 'lucide-react';
import { useAudioCues } from '../hooks/useAudioCues';
import { CONTENT } from '../config/content';

export const Trainers: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [spotlightPos, setSpotlightPos] = useState({ x: 500, y: 300 });
  const { playClick, playWhoosh, playLightSweep, playHoverTick } = useAudioCues();

  const handleSectionMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setSpotlightPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const trainerIcons = [Dumbbell, Zap, Flame, Compass];

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotX = ((y - centerY) / centerY) * -8;
    const rotY = ((x - centerX) / centerX) * 8;

    card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.02, 1.02, 1.02)`;

    const sweep = card.querySelector('.light-sweep') as HTMLElement;
    if (sweep) {
      sweep.style.opacity = '1';
      sweep.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(198, 255, 0, 0.22) 0%, transparent 65%)`;
    }
  };

  const handleCardMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform =
      'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    const sweep = e.currentTarget.querySelector('.light-sweep') as HTMLElement;
    if (sweep) sweep.style.opacity = '0';
  };

  return (
    <section
      id="trainers"
      ref={containerRef}
      onMouseMove={handleSectionMouseMove}
      className="relative w-full py-28 px-6 md:px-16 overflow-hidden bg-[#07070A]/90"
    >
      {/* Dynamic Cursor Spotlight across Trainers */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          background: `radial-gradient(750px circle at ${spotlightPos.x}px ${spotlightPos.y}px, rgba(198, 255, 0, 0.08) 0%, transparent 70%)`,
        }}
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-[#C6FF00] uppercase mb-2 font-semibold">
              <ShieldCheck size={15} />
              <span>HEAD COACHES</span>
            </div>
            <h2 className="font-display text-section-fluid text-primary tracking-tight">
              MASTER <span className="text-[#C6FF00]">COACHES</span>
            </h2>
          </div>
          <p className="max-w-md text-base text-secondary font-normal leading-relaxed">
            National champions and dedicated coaches ready to guide your form, track your progress,
            and push your limits safely.
          </p>
        </div>

        {/* 4 Trainers Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {CONTENT.trainers.map((trainer) => {
            return (
              <div
                key={trainer.name}
                onMouseMove={handleCardMouseMove}
                onMouseLeave={handleCardMouseLeave}
                onMouseEnter={playLightSweep}
                onClick={() => {
                  playClick();
                  playWhoosh();
                }}
                className="group relative rounded-xl bg-[#111116] border border-white/10 hover:border-[#C6FF00]/60 p-6 flex flex-col justify-between h-[480px] overflow-hidden cursor-pointer transition-all duration-300 backdrop-blur-md shadow-lg hover:shadow-[0_0_30px_rgba(198,255,0,0.2)]"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div className="light-sweep absolute inset-0 pointer-events-none opacity-0 transition-opacity duration-200 z-10" />

                {/* Real High-Contrast Coach Photo with clip-path mask */}
                <div
                  className="relative w-full h-56 rounded-lg overflow-hidden bg-[#161622] flex items-center justify-center border border-white/10 group-hover:border-[#C6FF00]/40 transition-colors flex-shrink-0"
                  style={{
                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 90%, 90% 100%, 0% 100%)',
                  }}
                >
                  <img
                    src={trainer.image}
                    alt={trainer.alt}
                    loading="lazy"
                    width={380}
                    height={450}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out filter grayscale contrast-125 brightness-95 group-hover:filter-none"
                  />

                  {/* Subtle Accent / Lime Tint Duotone Overlay */}
                  <div
                    className="absolute inset-0 mix-blend-color opacity-30 pointer-events-none group-hover:opacity-10 transition-opacity duration-300"
                    style={{ backgroundColor: trainer.accent }}
                  />

                  {/* Dark gradient overlay at the bottom so text & badges stay readable */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111116] via-[#111116]/40 to-transparent pointer-events-none" />

                  {/* Coach Number Tag */}
                  <div className="absolute top-3 right-3 text-[11px] font-mono px-2 py-0.5 rounded bg-black/80 border border-white/15 text-primary backdrop-blur-sm z-10 font-bold">
                    {trainer.imageTag}
                  </div>

                  {/* Experience Badge */}
                  <div className="absolute bottom-3 left-3 text-[10px] font-mono px-2.5 py-1 rounded bg-[#07070A]/90 border border-white/20 text-primary backdrop-blur-sm z-10 font-semibold tracking-wider flex items-center gap-1.5 shadow-md">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: trainer.accent }} />
                    <span>EXP // {trainer.experience}</span>
                  </div>
                </div>

                {/* Trainer Info */}
                <div className="relative z-20 mt-4">
                  <div className="text-xs font-mono uppercase tracking-widest text-[#C6FF00] mb-1 font-semibold">
                    {trainer.specialty}
                  </div>
                  <h3 className="font-display text-2xl md:text-3xl text-primary tracking-wide group-hover:text-[#C6FF00] transition-colors">
                    {trainer.name}
                  </h3>

                  <p className="mt-2 text-sm text-secondary italic font-normal line-clamp-2">
                    "{trainer.quote}"
                  </p>
                </div>

                {/* Bottom Bar */}
                <div className="relative z-20 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono text-muted min-h-[44px]">
                  <span>DISCIPLINE</span>
                  <span className="text-primary group-hover:text-[#C6FF00] transition-colors font-semibold">
                    VIEW BIO →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
