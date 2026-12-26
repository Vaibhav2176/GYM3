import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Flame, Clock, Activity } from 'lucide-react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { scrollTo } from '../lib/lenis';
import { useAudioCues } from '../hooks/useAudioCues';
import { CONTENT } from '../config/content';

// Optimized Micro Procedural Shader Canvas: ONLY runs when active
const ProgramShaderCanvas: React.FC<{ type: string; color: string; isActive: boolean }> = ({
  type,
  color,
  isActive,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!isActive) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let time = 0;

    const render = () => {
      time += 0.04;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (type === 'hiit') {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        const cx = w / 2;
        const cy = h / 2;
        for (let i = 0; i < 3; i++) {
          const r = ((time * 30 + i * 40) % 120) + 10;
          const alpha = Math.max(0, 1 - r / 120);
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 77, 26, ${alpha * 0.4})`;
          ctx.stroke();
        }
      } else if (type === 'yoga') {
        ctx.lineWidth = 1.5;
        for (let j = 0; j < 2; j++) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(118, 255, 3, ${0.3 - j * 0.1})`;
          for (let x = 0; x < w; x += 6) {
            const y = h / 2 + Math.sin(x * 0.025 + time + j * 0.8) * (18 + j * 8);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else if (type === 'boxing') {
        const cx = w / 2;
        const cy = h / 2;
        ctx.strokeStyle = `rgba(255, 145, 0, 0.35)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - 25, cy);
        ctx.lineTo(cx + 25, cy);
        ctx.moveTo(cx, cy - 25);
        ctx.lineTo(cx, cy + 25);
        ctx.stroke();

        const rip = (time * 40) % 80;
        ctx.beginPath();
        ctx.arc(cx, cy, rip, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 145, 0, ${Math.max(0, 0.4 - rip / 160)})`;
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(198, 255, 0, 0.1)`;
        const bars = 6;
        const bw = w / bars;
        for (let b = 0; b < bars; b++) {
          const barH = (Math.sin(time * 2 + b) * 0.5 + 0.5) * h * 0.55;
          ctx.fillRect(b * bw + 4, h - barH, bw - 8, barH);
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animId);
  }, [type, color, isActive]);

  return (
    <canvas
      ref={canvasRef}
      width={240}
      height={150}
      className={`absolute top-0 right-0 w-full h-40 pointer-events-none mix-blend-screen transition-opacity duration-300 ${
        isActive ? 'opacity-70' : 'opacity-0'
      }`}
    />
  );
};

export const Programs: React.FC = () => {
  const triggerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const { playClick, playWhoosh, playProgramCardTick, playProgramHover } = useAudioCues();
  const lastActiveRef = useRef<number>(0);

  useEffect(() => {
    if (!triggerRef.current || !trackRef.current) return;

    const track = trackRef.current;

    const ctx = gsap.context(() => {
      const totalScroll = track.scrollWidth - window.innerWidth + 80;

      gsap.to(track, {
        x: -totalScroll,
        ease: 'none',
        scrollTrigger: {
          trigger: triggerRef.current,
          start: 'top top',
          end: `+=${totalScroll * 0.85}`,
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(
              CONTENT.programs.length - 1,
              Math.floor(self.progress * CONTENT.programs.length)
            );
            if (idx !== lastActiveRef.current) {
              lastActiveRef.current = idx;
              playProgramCardTick();
            }
            setActiveCardIndex(idx);
          },
        },
      });
    }, triggerRef);

    return () => ctx.revert();
  }, [playProgramCardTick]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -8;
    const rotateY = ((x - centerX) / centerX) * 8;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform =
      'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  };

  return (
    <section id="programs" ref={triggerRef} className="relative w-full h-screen overflow-hidden bg-[#07070A]/85 flex flex-col justify-between">
      {/* Top Section Header: Flex-positioned in document flow, never overlaps cards */}
      <div className="flex-shrink-0 pt-10 sm:pt-14 px-6 md:px-16 z-20 pointer-events-none">
        <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-[#C6FF00] uppercase mb-1 font-semibold">
          <Activity size={14} />
          <span>TRAINING TRACKS</span>
        </div>
        <h2 className="font-display heading-nowrap text-3xl sm:text-5xl md:text-6xl text-[#F4F1EA] tracking-tight drop-shadow-md">
          CHOOSE YOUR <span className="text-[#C6FF00]">TRAINING</span>
        </h2>
      </div>

      {/* Horizontal Cards Deck: Positioned safely below header */}
      <div className="flex-1 w-full flex items-center overflow-hidden my-auto py-2">
        <div
          ref={trackRef}
          className="flex items-center gap-6 sm:gap-8 pl-6 md:pl-16 pr-24 will-change-transform"
        >
          {CONTENT.programs.map((program, index) => {
            const isActive = index === activeCardIndex;

            return (
              <div
                key={program.id}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                onMouseEnter={() => playProgramHover(program.shaderType)}
                onClick={() => {
                  setActiveCardIndex(index);
                  playClick();
                }}
                className={`relative flex-shrink-0 w-[270px] sm:w-[350px] md:w-[380px] h-[440px] sm:h-[480px] rounded-xl p-6 sm:p-8 flex flex-col justify-between cursor-pointer transition-all duration-300 ease-out backdrop-blur-xl border ${
                  isActive
                    ? 'bg-[#14141C]/95 border-[#C6FF00] shadow-[0_0_35px_rgba(198,255,0,0.25)] scale-[1.02]'
                    : 'bg-[#0E0E14]/90 border-white/10 hover:border-white/30 hover:bg-[#12121A]'
                }`}
                style={{
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Procedural Shader Canvas */}
                <ProgramShaderCanvas
                  type={program.shaderType}
                  color={program.color}
                  isActive={isActive}
                />

                {/* Card Top Metadata */}
                <div className="relative z-10 flex items-center justify-between">
                  <span
                    className="text-[11px] font-mono tracking-widest px-2.5 py-1 rounded-sm uppercase font-bold"
                    style={{
                      backgroundColor: `${program.color}18`,
                      color: program.color,
                      border: `1px solid ${program.color}50`,
                    }}
                  >
                    {program.tag}
                  </span>

                  <span className="text-xs font-mono text-muted tracking-widest font-semibold">
                    0{index + 1} / 06
                  </span>
                </div>

                {/* Card Body */}
                <div className="relative z-10 my-auto">
                  <div className="text-xs font-mono uppercase tracking-widest text-muted mb-1 font-medium">
                    {program.category}
                  </div>
                  <h3 className="font-display heading-nowrap text-2xl sm:text-3xl md:text-4xl text-primary tracking-wide mb-3">
                    {program.title}
                  </h3>
                  <p className="text-sm sm:text-base text-secondary leading-relaxed font-normal">
                    {program.description}
                  </p>

                  <div className="mt-4 flex items-center gap-4 text-xs font-mono text-primary pt-3 border-t border-white/10 font-medium">
                    <div className="flex items-center gap-1.5">
                      <Flame size={14} className="text-[#FF4D1A]" />
                      <span>{program.intensity}</span>
                    </div>
                    <span className="w-1 h-1 rounded-full bg-white/20" />
                    <div className="flex items-center gap-1.5">
                      <Clock size={14} className="text-[#C6FF00]" />
                      <span>{program.duration}</span>
                    </div>
                  </div>
                </div>

                {/* Card Bottom CTA Button */}
                <div className="relative z-10 pt-2 flex items-center justify-between min-h-[44px]">
                  <a
                    href="#join"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo('#join');
                      playWhoosh();
                    }}
                    className="inline-flex items-center gap-2 text-xs font-display tracking-widest text-[#C6FF00] hover:text-white uppercase group/btn min-h-[44px] items-center"
                  >
                    <span className="font-bold">CLAIM FREE PASS</span>
                    <ArrowUpRight
                      size={15}
                      className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform"
                    />
                  </a>

                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: program.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="h-6 flex-shrink-0" />
    </section>
  );
};
