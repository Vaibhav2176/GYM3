import React, { useEffect, useRef } from 'react';
import { ArrowDown, Flame, Shield, Award } from 'lucide-react';
import { gsap } from '../lib/gsap';
import { scrollTo } from '../lib/lenis';
import { useAudioCues } from '../hooks/useAudioCues';
import { CONTENT } from '../config/content';

export const Hero: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const headlineLettersRef = useRef<HTMLSpanElement[]>([]);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const ctaGroupRef = useRef<HTMLDivElement>(null);
  const badgesRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const { playWhoosh, playClick, playHoverTick, playShimmer, playHeroHum, playLightningCrackle } = useAudioCues();

  const titleText = CONTENT.brand.name; // "VOLTFORGE"

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Split text masked rise animation
      gsap.fromTo(
        headlineLettersRef.current,
        {
          yPercent: 110,
          opacity: 0,
        },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.03,
          ease: 'power3.out',
          delay: 0.05,
          onStart: () => {
            playWhoosh();
          },
          onComplete: () => {
            playShimmer();
            playHeroHum();
          },
        }
      );

      // Tagline blur-to-sharp fade at 0.25s
      gsap.fromTo(
        taglineRef.current,
        {
          opacity: 0,
          filter: 'blur(8px)',
          y: 15,
        },
        {
          opacity: 1,
          filter: 'blur(0px)',
          y: 0,
          duration: 0.6,
          ease: 'power2.out',
          delay: 0.25,
        }
      );

      // CTAs and Badges entrance at 0.35s
      gsap.fromTo(
        [ctaGroupRef.current, badgesRef.current],
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power2.out',
          delay: 0.35,
        }
      );

      // Scroll Cue pulse
      gsap.fromTo(
        scrollCueRef.current,
        { opacity: 0, y: -8 },
        {
          opacity: 0.85,
          y: 0,
          duration: 0.9,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 0.7,
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [playWhoosh]);

  return (
    <section
      ref={containerRef}
      className="relative w-full min-h-screen flex flex-col justify-between pt-24 pb-8 px-4 sm:px-8 md:px-12 pointer-events-none select-none z-10"
    >
      {/* Top Navbar spacer */}
      <div className="h-4 sm:h-8" />

      {/* Main Center Content with Soft Dark Scrim for Perfect Legibility */}
      <div className="relative max-w-5xl mx-auto w-full text-center flex flex-col items-center my-auto py-4">
        {/* Soft Radial Scrim behind typography */}
        <div className="absolute inset-0 -z-10 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(7,7,10,0.92)_0%,rgba(7,7,10,0.5)_55%,transparent_80%)] blur-2xl pointer-events-none transform scale-125" />

        {/* Concept Chip Badge */}
        <div
          ref={badgesRef}
          className="pointer-events-auto inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#111116]/90 border border-[#C6FF00]/40 backdrop-blur-md mb-4 sm:mb-6 shadow-[0_0_20px_rgba(198,255,0,0.15)]"
        >
          <Flame size={14} className="text-[#FF4D1A] animate-pulse" />
          <span className="text-xs font-mono tracking-widest text-[#F4F1EA] uppercase font-semibold">
            RAW STEEL • ELECTRIC ENERGY
          </span>
        </div>

        {/* Fluid Non-Wrapping Headline */}
        <h1 className="font-display heading-nowrap text-hero-fluid text-[#F4F1EA] flex justify-center overflow-hidden py-1 drop-shadow-[0_4px_30px_rgba(0,0,0,0.9)] select-none">
          {titleText.split('').map((char, index) => (
            <span
              key={index}
              ref={(el) => {
                if (el) headlineLettersRef.current[index] = el;
              }}
              className="inline-block transform-gpu transition-colors duration-300 hover:text-[#C6FF00] hover:drop-shadow-[0_0_35px_#C6FF00]"
            >
              {char}
            </span>
          ))}
        </h1>

        {/* Short, Punchy Human Tagline */}
        <p
          ref={taglineRef}
          className="mt-4 sm:mt-6 max-w-2xl text-base sm:text-xl md:text-2xl text-secondary font-normal tracking-wide leading-relaxed drop-shadow-md px-2"
        >
          <span className="text-[#C6FF00] font-bold">{CONTENT.brand.tagline}</span>{' '}
          {CONTENT.brand.subtagline}
        </p>

        {/* CTAs */}
        <div
          ref={ctaGroupRef}
          className="pointer-events-auto mt-6 sm:mt-10 flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full sm:w-auto px-4 sm:px-0"
        >
          {/* Primary CTA */}
          <a
            href="#join"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('#join');
              playClick();
            }}
            onMouseEnter={playHoverTick}
            className="group relative w-full sm:w-auto px-8 sm:px-9 py-3.5 sm:py-4 rounded-sm bg-[#C6FF00] text-[#07070A] font-display text-base sm:text-lg tracking-wider uppercase overflow-hidden shadow-[0_0_30px_rgba(198,255,0,0.4)] hover:shadow-[0_0_50px_rgba(198,255,0,0.8)] transition-all duration-300 min-h-[48px] flex items-center justify-center font-bold"
          >
            <span className="relative z-10 flex items-center gap-2 font-bold text-[#07070A]">
              {CONTENT.brand.ctaPrimary}
              <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </span>
            <div className="absolute inset-0 bg-[#F4F1EA] translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
          </a>

          {/* Secondary CTA */}
          <a
            href="#programs"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('#programs');
              playClick();
            }}
            onMouseEnter={playHoverTick}
            className="group w-full sm:w-auto px-7 sm:px-8 py-3.5 sm:py-4 rounded-sm bg-[#111116]/90 border border-white/15 hover:border-[#C6FF00]/60 text-primary font-display text-base sm:text-lg tracking-wider uppercase backdrop-blur-md hover:bg-[#1A1A22] transition-all duration-300 flex items-center justify-center gap-2 min-h-[48px]"
          >
            <span className="text-primary">{CONTENT.brand.ctaSecondary}</span>
            <span className="text-[#C6FF00] group-hover:translate-y-0.5 transition-transform">
              ↓
            </span>
          </a>
        </div>

        {/* Live Features Bar */}
        <div className="mt-8 sm:mt-12 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs font-mono tracking-wider text-muted border-t border-white/10 pt-4 w-full max-w-xl">
          <div className="flex items-center gap-2">
            <Award size={15} className="text-[#C6FF00]" />
            <span className="text-primary font-medium">25,000 SQ FT</span>
          </div>
          <span className="hidden sm:inline w-1 h-1 rounded-full bg-white/20" />
          <div className="flex items-center gap-2">
            <Shield size={15} className="text-[#FF4D1A]" />
            <span className="text-primary font-medium">ELEIKO EQUIPMENT</span>
          </div>
          <span className="hidden sm:inline w-1 h-1 rounded-full bg-white/20" />
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#C6FF00] animate-ping" />
            <span className="text-[#C6FF00] font-medium">OPEN TIL 11 PM</span>
          </div>
        </div>
      </div>

      {/* Pulsing Scroll Cue */}
      <div
        ref={scrollCueRef}
        onClick={() => scrollTo('#chapters')}
        className="pointer-events-auto flex flex-col items-center justify-center gap-1.5 cursor-pointer group mt-2 mb-2"
      >
        <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.25em] text-secondary group-hover:text-[#C6FF00] transition-colors font-medium">
          SCROLL TO EXPLORE
        </span>
        <div className="w-7 h-10 sm:w-8 sm:h-11 rounded-full border border-white/25 group-hover:border-[#C6FF00] flex items-center justify-center transition-colors">
          <ArrowDown size={14} className="text-[#C6FF00] animate-bounce" />
        </div>
      </div>
    </section>
  );
};
