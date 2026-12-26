import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Music, Zap } from 'lucide-react';
import { useScrollStore } from '../hooks/useScrollStore';
import { useAudioCues } from '../hooks/useAudioCues';
import { audioEngine } from '../audio/AudioEngine';
import { LogoMark } from '../components/LogoMark';
import { scrollTo } from '../lib/lenis';
import { CONTENT } from '../config/content';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showEasterEggBolt, setShowEasterEggBolt] = useState(false);
  const soundEnabled = useScrollStore((s) => s.soundEnabled);
  const toggleSound = useScrollStore((s) => s.toggleSound);
  const musicEnabled = useScrollStore((s) => s.musicEnabled);
  const toggleMusic = useScrollStore((s) => s.toggleMusic);
  const triggerBurst = useScrollStore((s) => s.triggerBurst);
  const { playClick, playSpark, playHoverTick } = useAudioCues();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSoundToggle = () => {
    toggleSound();
    playSpark();
  };

  const handleMusicToggle = () => {
    toggleMusic();
    playClick();
  };

  const handleLogoClick = () => {
    // Logo Easter Egg: Screen-wide lightning bolt + thunder audio + 3D particle burst
    audioEngine.playThunderEasterEgg();
    triggerBurst();
    setShowEasterEggBolt(true);
    setTimeout(() => setShowEasterEggBolt(false), 450);
    scrollTo(0);
  };

  const navLinks = [
    { label: 'Chapters', href: '#chapters' },
    { label: 'Programs', href: '#programs' },
    { label: 'Stats', href: '#stats' },
    { label: 'Coaches', href: '#trainers' },
    { label: 'Results', href: '#transformations' },
    { label: 'Pricing', href: '#membership' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        isScrolled
          ? 'py-3 bg-[#07070A]/90 backdrop-blur-xl border-b border-white/10 shadow-2xl'
          : 'py-5 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        {/* Brand Logo & Studio Location Badge */}
        <div
          className="flex items-center gap-3 cursor-pointer group min-h-[44px]"
          onClick={handleLogoClick}
          onMouseEnter={playHoverTick}
          title="Click to trigger Volt surge"
        >
          <LogoMark size={36} />
          <div className="flex flex-col">
            <span className="font-display text-2xl tracking-wider text-[#F4F1EA] group-hover:text-[#C6FF00] transition-colors">
              {CONTENT.brand.name}
            </span>
            <div className="flex items-center gap-1.5 text-[11px] font-mono tracking-widest text-[#A0A0AA]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C6FF00] animate-pulse" />
              <span>{CONTENT.brand.location.toUpperCase()}</span>
            </div>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-8 text-xs uppercase tracking-[0.2em] font-semibold text-secondary">
          {navLinks.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                scrollTo(item.href);
                playClick();
              }}
              onMouseEnter={playHoverTick}
              className="relative py-2 hover:text-[#C6FF00] transition-colors duration-200 group min-h-[44px] flex items-center"
            >
              {item.label}
              <span className="absolute bottom-1 left-0 w-0 h-[2px] bg-[#C6FF00] transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </nav>

        {/* Right Actions: Audio Controls + CTA */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Optional Music Synth Bed Toggle */}
          {soundEnabled && (
            <button
              onClick={handleMusicToggle}
              onMouseEnter={playHoverTick}
              aria-label={musicEnabled ? 'Turn Off Background Synth Chords' : 'Turn On Background Synth Chords'}
              className={`p-2.5 rounded-full border transition-all duration-200 min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer ${
                musicEnabled
                  ? 'bg-[#181824] border-[#C6FF00] text-[#C6FF00] shadow-[0_0_12px_rgba(198,255,0,0.3)]'
                  : 'bg-[#111116] border-white/15 text-[#A0A0AA] hover:text-[#F4F1EA] hover:border-white/30'
              }`}
              title={musicEnabled ? 'Cinematic Chords: ON' : 'Cinematic Chords: OFF (Click to enable)'}
            >
              <Music size={15} />
            </button>
          )}

          {/* Master Audio Design Toggle with Animated Equalizer */}
          <button
            onClick={handleSoundToggle}
            onMouseEnter={playHoverTick}
            aria-label={soundEnabled ? 'Mute sound effects and ambient drone' : 'Turn on sound effects and ambient drone'}
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-full bg-[#111116] border border-white/15 hover:border-[#C6FF00]/60 hover:bg-[#1A1A22] text-secondary hover:text-[#C6FF00] transition-all duration-200 min-w-[44px] min-h-[44px] justify-center cursor-pointer"
            title={soundEnabled ? 'Audio Active (Click to mute)' : 'Audio Muted (Click to enable)'}
          >
            {soundEnabled ? (
              <div className="flex items-end gap-[2px] h-3.5 w-3.5 overflow-hidden" aria-hidden="true">
                <span className="w-[3px] bg-[#C6FF00] rounded-sm animate-eq-1" />
                <span className="w-[3px] bg-[#C6FF00] rounded-sm animate-eq-2" />
                <span className="w-[3px] bg-[#C6FF00] rounded-sm animate-eq-3" />
              </div>
            ) : (
              <VolumeX size={17} />
            )}
            <span className="hidden sm:inline text-xs font-mono tracking-wider font-semibold">
              {soundEnabled ? 'AUDIO ON' : 'AUDIO OFF'}
            </span>
          </button>

          {/* Primary Navbar CTA */}
          <a
            href="#join"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('#join');
              playClick();
            }}
            onMouseEnter={playHoverTick}
            className="relative inline-flex items-center gap-1.5 px-5 py-2.5 rounded-sm bg-[#C6FF00] text-[#07070A] font-display text-sm tracking-wider uppercase overflow-hidden group shadow-[0_0_20px_rgba(198,255,0,0.35)] hover:shadow-[0_0_30px_rgba(198,255,0,0.6)] transition-all duration-300 min-h-[44px]"
          >
            <span className="relative z-10 font-bold flex items-center gap-1.5">
              <Zap size={14} className="fill-[#07070A]" />
              {CONTENT.brand.ctaPrimary}
            </span>
            <div className="absolute inset-0 bg-[#F4F1EA] translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
          </a>
        </div>
      </div>

      {/* Screen-Wide Easter Egg Lightning Bolt Surge */}
      {showEasterEggBolt && (
        <div className="fixed inset-0 pointer-events-none z-[9999] flex items-center justify-center overflow-hidden">
          {/* Intense flash bloom */}
          <div className="absolute inset-0 bg-[#C6FF00]/25 animate-pulse mix-blend-screen" />
          <div className="absolute inset-0 bg-white/35 animate-ping" />
          
          {/* Jagged branching lightning bolt SVG */}
          <svg
            className="w-full h-full object-cover filter drop-shadow-[0_0_30px_#C6FF00] drop-shadow-[0_0_60px_#FFFFFF]"
            viewBox="0 0 1000 1000"
            fill="none"
          >
            <path
              d="M 120 0 L 240 280 L 190 320 L 380 520 L 310 560 L 520 780 L 460 810 L 620 1000"
              stroke="#FFFFFF"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path
              d="M 120 0 L 240 280 L 190 320 L 380 520 L 310 560 L 520 780 L 460 810 L 620 1000"
              stroke="#C6FF00"
              strokeWidth="24"
              strokeOpacity="0.8"
              strokeLinecap="round"
            />
            {/* Secondary branch */}
            <path
              d="M 380 520 L 500 580 L 470 650 L 680 740 L 640 820 L 850 920"
              stroke="#C6FF00"
              strokeWidth="12"
              strokeOpacity="0.7"
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}
    </header>
  );
};
