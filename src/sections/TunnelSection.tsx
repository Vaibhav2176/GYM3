import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { useScrollStore } from '../hooks/useScrollStore';
import { useAudioCues } from '../hooks/useAudioCues';
import { CONTENT } from '../config/content';

export const TunnelSection: React.FC = () => {
  const triggerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const setInTunnel = useScrollStore((s) => s.setInTunnel);
  const setTunnelProgress = useScrollStore((s) => s.setTunnelProgress);
  const velocity = useScrollStore((s) => s.velocity);
  const { playTunnelPass } = useAudioCues();
  const lastPassRef = useRef<number>(0);

  useEffect(() => {
    if (!triggerRef.current || !containerRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: triggerRef.current,
        start: 'top top',
        end: '+=120%',
        pin: containerRef.current,
        scrub: 0.3,
        onEnter: () => setInTunnel(true),
        onEnterBack: () => setInTunnel(true),
        onLeave: () => setInTunnel(false),
        onLeaveBack: () => setInTunnel(false),
        onUpdate: (self) => {
          const p = self.progress;
          setTunnelProgress(p);

          // Doppler pass tick each time a light section rushes by
          const step = Math.floor(p * 8);
          if (step !== lastPassRef.current) {
            lastPassRef.current = step;
            playTunnelPass();
          }

          const wordEls = containerRef.current?.querySelectorAll('.tunnel-word');
          if (wordEls && wordEls.length === 3) {
            const op1 = p < 0.35 ? Math.sin((p / 0.35) * Math.PI) : 0;
            const sc1 = 0.85 + p * 1.3;

            const p2 = (p - 0.35) / 0.35;
            const op2 = p >= 0.35 && p < 0.70 ? Math.sin(p2 * Math.PI) : 0;
            const sc2 = 0.85 + p2 * 1.3;

            const p3 = (p - 0.70) / 0.30;
            const op3 = p >= 0.70 ? Math.sin(p3 * Math.PI) : 0;
            const sc3 = 0.85 + p3 * 1.3;

            (wordEls[0] as HTMLElement).style.opacity = `${op1}`;
            (wordEls[0] as HTMLElement).style.transform = `scale(${sc1}) translateZ(${p * 150}px)`;

            (wordEls[1] as HTMLElement).style.opacity = `${op2}`;
            (wordEls[1] as HTMLElement).style.transform = `scale(${sc2}) translateZ(${p2 * 150}px)`;

            (wordEls[2] as HTMLElement).style.opacity = `${op3}`;
            (wordEls[2] as HTMLElement).style.transform = `scale(${sc3}) translateZ(${p3 * 150}px)`;
          }
        },
      });
    }, triggerRef);

    return () => ctx.revert();
  }, [setInTunnel, setTunnelProgress, playTunnelPass]);

  const speedKmh = Math.round(35 + Math.min(Math.abs(velocity) * 110, 140));

  return (
    <div ref={triggerRef} className="relative w-full h-[180vh]">
      <div
        ref={containerRef}
        className="w-full h-screen sticky top-0 flex flex-col justify-between items-center overflow-hidden pointer-events-none select-none px-6 py-12"
      >
        <div className="h-10" />

        {/* Soft center scrim for maximum word legibility */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(7,7,10,0.65)_0%,transparent_75%)] pointer-events-none -z-10" />

        {/* Parallax Depth Flash Words: Fluid & Non-wrapping */}
        <div className="relative w-full max-w-5xl h-72 sm:h-96 flex items-center justify-center my-auto">
          {CONTENT.tunnelWords.map((item, idx) => (
            <div
              key={idx}
              className="tunnel-word absolute font-display heading-nowrap text-chapter-fluid text-[#C6FF00] drop-shadow-[0_4px_40px_rgba(0,0,0,0.95)] transition-transform duration-75 ease-out opacity-0 text-center select-none"
            >
              {item.text}
            </div>
          ))}
        </div>

        {/* Speedometer Dock: Guaranteed independent space */}
        <div className="flex-shrink-0 flex items-center justify-between w-full max-w-5xl px-4 sm:px-8 text-xs font-mono tracking-widest text-[#A0A0AA] pb-4">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C6FF00] animate-ping" />
            <span className="text-[#F4F1EA] font-semibold">TUNNEL RUN</span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-display text-[#F4F1EA] tabular-nums">
              {speedKmh}
            </span>
            <span className="text-xs text-[#C6FF00] font-bold">KM/H</span>
          </div>
        </div>
      </div>
    </div>
  );
};
