import React, { useState } from 'react';
import { ArrowUp, Instagram, Youtube, Twitter, MapPin, Clock, Zap } from 'lucide-react';
import { scrollTo } from '../lib/lenis';
import { useAudioCues } from '../hooks/useAudioCues';
import { useScrollStore } from '../hooks/useScrollStore';
import { LogoMark } from '../components/LogoMark';
import { CONTENT } from '../config/content';

export const Footer: React.FC = () => {
  const [isLaunching, setIsLaunching] = useState(false);
  const { playBackToTopWhoosh, playClick, playHoverTick } = useAudioCues();
  const triggerBurst = useScrollStore((s) => s.triggerBurst);

  const handleBackToTop = () => {
    setIsLaunching(true);
    triggerBurst();
    playBackToTopWhoosh();
    scrollTo(0);
    setTimeout(() => setIsLaunching(false), 800);
  };

  return (
    <footer className="relative w-full bg-[#050508] border-t border-white/10 pt-20 pb-12 px-6 md:px-16 overflow-hidden">
      {/* Subtle Rising Embers Ambient Layer */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30">
        {[...Array(12)].map((_, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-[#FF4D1A] animate-ping"
            style={{
              left: `${(i * 8.3) + (i % 3) * 2}%`,
              bottom: `${10 + (i % 5) * 15}%`,
              width: `${2 + (i % 3)}px`,
              height: `${2 + (i % 3)}px`,
              animationDuration: `${3 + (i % 4)}s`,
              animationIterationCount: 'infinite',
              boxShadow: '0 0 8px #FF4D1A',
            }}
          />
        ))}
      </div>

      {/* Lightning Ascent Beam Effect */}
      {isLaunching && (
        <div className="fixed inset-y-0 right-12 w-1.5 bg-[#C6FF00] shadow-[0_0_30px_#C6FF00] z-[9999] pointer-events-none animate-pulse" />
      )}

      <div className="max-w-7xl mx-auto flex flex-col justify-between">
        {/* Top Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-16 border-b border-white/10">
          {/* Col 1: Brand & Concept */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <LogoMark size={36} />
              <span className="font-display text-3xl tracking-wider text-[#F4F1EA]">
                {CONTENT.brand.name}
              </span>
            </div>
            <p className="text-sm text-secondary leading-relaxed font-normal mb-5">
              {CONTENT.brand.concept}
            </p>
            <div className="text-xs font-mono tracking-wider text-[#C6FF00] font-semibold">
              BENGALURU, INDIA // EST. 2014
            </div>
          </div>

          {/* Col 2: Studio Location & Hours */}
          <div>
            <h4 className="font-display text-sm tracking-widest uppercase text-primary mb-3 flex items-center gap-2">
              <MapPin size={15} className="text-[#C6FF00]" />
              <span>Location</span>
            </h4>
            <p className="text-sm text-secondary leading-relaxed font-normal mb-4">
              {CONTENT.brand.address}
            </p>

            <h4 className="font-display text-sm tracking-widest uppercase text-primary mb-2 flex items-center gap-2 mt-4">
              <Clock size={15} className="text-[#FF4D1A]" />
              <span>Gym Hours</span>
            </h4>
            <p className="text-sm text-secondary font-normal">
              {CONTENT.brand.hours.weekday}
            </p>
            <p className="text-sm text-secondary font-normal">
              {CONTENT.brand.hours.weekend}
            </p>
          </div>

          {/* Col 3: Navigation Quick Links */}
          <div>
            <h4 className="font-display text-sm tracking-widest uppercase text-primary mb-3">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm font-mono text-muted">
              {['Chapters', 'Programs', 'Stats', 'Trainers', 'Transformations', 'Membership'].map((link) => (
                <li key={link}>
                  <a
                    href={`#${link.toLowerCase()}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(`#${link.toLowerCase()}`);
                      playClick();
                    }}
                    onMouseEnter={playHoverTick}
                    className="hover:text-[#C6FF00] transition-colors inline-block py-1 min-h-[32px]"
                  >
                    // {link.toUpperCase()}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Launch Camera Upward */}
          <div className="flex flex-col justify-between items-start md:items-end">
            <div>
              <h4 className="font-display text-sm tracking-widest uppercase text-primary mb-3 md:text-right">
                Ascent
              </h4>
              <button
                onClick={handleBackToTop}
                onMouseEnter={playHoverTick}
                aria-label="Back to top"
                className="group p-4 rounded-xl bg-[#111116] border border-white/15 hover:border-[#C6FF00] hover:shadow-[0_0_25px_rgba(198,255,0,0.35)] transition-all duration-300 flex items-center gap-3 min-h-[48px] cursor-pointer"
              >
                <div className="text-left md:text-right">
                  <div className="text-xs font-display text-primary group-hover:text-[#C6FF00]">
                    BACK TO TOP
                  </div>
                  <div className="text-[11px] font-mono text-muted">
                    LIGHTNING ASCENT
                  </div>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#C6FF00] text-[#07070A] flex items-center justify-center group-hover:-translate-y-1 transition-transform">
                  <ArrowUp size={18} strokeWidth={2.5} />
                </div>
              </button>
            </div>

            {/* Socials */}
            <div className="flex items-center gap-3 mt-6">
              <a
                href="#"
                aria-label="Instagram"
                className="p-3 rounded-lg bg-white/5 hover:bg-[#C6FF00] hover:text-[#07070A] text-secondary transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <Instagram size={18} />
              </a>
              <a
                href="#"
                aria-label="YouTube"
                className="p-3 rounded-lg bg-white/5 hover:bg-[#C6FF00] hover:text-[#07070A] text-secondary transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <Youtube size={18} />
              </a>
              <a
                href="#"
                aria-label="Twitter / X"
                className="p-3 rounded-lg bg-white/5 hover:bg-[#C6FF00] hover:text-[#07070A] text-secondary transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <Twitter size={18} />
              </a>
            </div>
          </div>
        </div>

        {/* Giant Outlined Wordmark with Glossy Reflective Floor */}
        <div className="relative w-full text-center pt-8 pb-12 select-none overflow-hidden">
          {/* Main Giant Outlined Wordmark */}
          <div className="relative z-10 font-display heading-nowrap text-[14vw] leading-[0.8] tracking-tighter text-stroke-white opacity-75 hover:opacity-100 hover:text-stroke-volt transition-all duration-400 cursor-default">
            {CONTENT.brand.name}
          </div>

          {/* Mirrored Glossy Floor Reflection */}
          <div
            className="font-display heading-nowrap text-[14vw] leading-[0.8] tracking-tighter text-stroke-white opacity-20 transform scale-y-[-1] blur-[3px] select-none pointer-events-none mt-[-1vw]"
            style={{
              maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 80%)',
              WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 80%)',
            }}
          >
            {CONTENT.brand.name}
          </div>

          {/* Glossy Horizon Sheen Line */}
          <div className="absolute inset-x-0 bottom-12 h-px bg-gradient-to-r from-transparent via-[#C6FF00]/50 to-transparent pointer-events-none" />
        </div>

        {/* Bottom Legal */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-[#A0A0AA] pt-6 border-t border-white/10 gap-3">
          <div>
            © {new Date().getFullYear()} VOLTFORGE GYM. ALL RIGHTS RESERVED.
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-white transition-colors py-1">PRIVACY</a>
            <a href="#" className="hover:text-white transition-colors py-1">TERMS</a>
            <a href="#" className="hover:text-white transition-colors py-1">SECURITY</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
