import React, { useState, useRef, useEffect } from 'react';
import { Zap, CheckCircle2, Shield, Clock, MapPin } from 'lucide-react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { useAudioCues } from '../hooks/useAudioCues';
import { useScrollStore } from '../hooks/useScrollStore';
import { LogoMark } from '../components/LogoMark';
import { CONTENT } from '../config/content';

interface Spark {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
}

export const FinalCTA: React.FC = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [program, setProgram] = useState<string>(CONTENT.programs[0].title);
  const [submitted, setSubmitted] = useState(false);
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([]);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const { playShockwaveBoom, playSuccessChime, playFinalSwell, playHoverTick } = useAudioCues();
  const triggerBurst = useScrollStore((s) => s.triggerBurst);
  const sectionRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 75%',
        once: true,
        onEnter: () => {
          playFinalSwell();
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [playFinalSwell]);

  const spawnSparkBurst = (originX: number, originY: number) => {
    const colors = ['#C6FF00', '#FF4D1A', '#FFFFFF', '#E0FFAA'];
    const newSparks: Spark[] = [];
    for (let i = 0; i < 28; i++) {
      const angle = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.3;
      const speed = 60 + Math.random() * 140;
      newSparks.push({
        id: Date.now() + i,
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: colors[i % colors.length],
      });
    }
    setSparks((prev) => [...prev, ...newSparks]);
    setTimeout(() => {
      setSparks((prev) => prev.filter((s) => !newSparks.some((ns) => ns.id === s.id)));
    }, 900);
  };

  const handleButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newRipple = { x, y, id: Date.now() };
    setRipples((prev) => [...prev, newRipple]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
    }, 1000);

    // Trigger 3D scene particle explosion & spark firework
    triggerBurst();
    spawnSparkBurst(e.clientX, e.clientY);
    playShockwaveBoom();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    setSubmitted(true);
    triggerBurst();
    if (buttonRef.current) {
      const b = buttonRef.current.getBoundingClientRect();
      spawnSparkBurst(b.left + b.width / 2, b.top + b.height / 2);
    }
    playSuccessChime();
  };

  return (
    <section
      id="join"
      ref={sectionRef}
      className="relative w-full min-h-screen py-28 px-6 md:px-16 flex flex-col items-center justify-center overflow-hidden bg-[#07070A]/90"
    >
      {/* Background Volumetric Glow */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className="w-[550px] h-[550px] rounded-full bg-[radial-gradient(circle,rgba(198,255,0,0.12)_0%,transparent_70%)] animate-pulse" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto w-full text-center flex flex-col items-center">
        {/* Glowing Logo Plate Mark */}
        <div className="mb-6 animate-pulse">
          <LogoMark size={68} />
        </div>

        {/* Giant Headline */}
        <h2 className="font-display heading-nowrap text-hero-fluid leading-[0.85] tracking-tight text-[#F4F1EA] uppercase mb-4 drop-shadow-xl text-center">
          YOUR <span className="text-[#C6FF00]">MOVE.</span>
        </h2>

        <p className="max-w-xl text-lg sm:text-xl text-[#D0D0DA] font-normal leading-relaxed mb-10">
          Try the gym floor and meet our coaches for free. No credit card required.
        </p>

        {/* Booking Form Card with Wrapping Lightning Arcs */}
        <div className="relative w-full max-w-lg p-8 sm:p-10 rounded-2xl bg-[#111116]/95 border border-[#C6FF00]/40 backdrop-blur-2xl shadow-[0_0_50px_rgba(198,255,0,0.15)] group">
          {/* Animated Wrapping Lightning Arcs */}
          <div className="absolute -inset-[2px] rounded-2xl pointer-events-none overflow-hidden">
            <div className="absolute inset-0 border-2 border-[#C6FF00]/40 rounded-2xl animate-pulse" />
            <div className="absolute top-0 left-0 w-24 h-[2px] bg-[#C6FF00] shadow-[0_0_12px_#C6FF00] animate-[marquee_4s_linear_infinite]" />
            <div className="absolute bottom-0 right-0 w-24 h-[2px] bg-[#C6FF00] shadow-[0_0_12px_#C6FF00] animate-[marquee_4s_linear_infinite_reverse]" />
          </div>
          {submitted ? (
            <div className="flex flex-col items-center py-6 text-center animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-[#C6FF00]/20 border border-[#C6FF00] flex items-center justify-center text-[#C6FF00] mb-4">
                <CheckCircle2 size={36} />
              </div>
              <h3 className="font-display text-3xl text-primary tracking-wide mb-2">
                FREE TRIAL PASS CLAIMED
              </h3>
              <p className="text-base text-secondary mb-6 max-w-sm">
                Welcome, <span className="text-[#C6FF00] font-bold">{name}</span>. Our desk coach will send your guest check-in pass via SMS.
              </p>
              <div className="flex flex-col gap-2.5 text-xs font-mono text-[#C6FF00] bg-[#C6FF00]/10 p-4 rounded border border-[#C6FF00]/30 w-full text-left">
                <div className="flex items-center gap-2">
                  <MapPin size={14} />
                  <span>{CONTENT.brand.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={14} />
                  <span>{CONTENT.brand.hours.weekday}</span>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-left">
              <div>
                <label htmlFor="name-input" className="block text-xs font-mono tracking-wider text-muted uppercase mb-1.5 font-medium">
                  Your Full Name
                </label>
                <input
                  id="name-input"
                  type="text"
                  required
                  placeholder="e.g. Vikram Malhotra"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-md bg-[#181822] border border-white/15 focus:border-[#C6FF00] text-primary placeholder-[#666675] text-base focus:outline-none focus:ring-1 focus:ring-[#C6FF00] transition-colors min-h-[48px]"
                />
              </div>

              <div>
                <label htmlFor="phone-input" className="block text-xs font-mono tracking-wider text-muted uppercase mb-1.5 font-medium">
                  Mobile Number (+91)
                </label>
                <input
                  id="phone-input"
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-md bg-[#181822] border border-white/15 focus:border-[#C6FF00] text-primary placeholder-[#666675] text-base focus:outline-none focus:ring-1 focus:ring-[#C6FF00] transition-colors font-mono min-h-[48px]"
                />
              </div>

              <div>
                <label htmlFor="program-select" className="block text-xs font-mono tracking-wider text-muted uppercase mb-1.5 font-medium">
                  Select Training Discipline
                </label>
                <select
                  id="program-select"
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-md bg-[#181822] border border-white/15 focus:border-[#C6FF00] text-primary text-base focus:outline-none focus:ring-1 focus:ring-[#C6FF00] transition-colors min-h-[48px]"
                >
                  {CONTENT.programs.map((p) => (
                    <option key={p.id} value={p.title} className="bg-[#111116] text-primary">
                      {p.title} — {p.category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Pulsing Button with Shockwave Ripple */}
              <div className="relative mt-2">
                <button
                  ref={buttonRef}
                  type="submit"
                  onClick={handleButtonClick}
                  className="relative w-full py-4 rounded bg-[#C6FF00] text-[#07070A] font-display text-lg tracking-wider uppercase overflow-hidden shadow-[0_0_30px_rgba(198,255,0,0.5)] hover:shadow-[0_0_50px_rgba(198,255,0,0.8)] transition-all duration-300 flex items-center justify-center gap-2 group min-h-[52px]"
                >
                  <Zap size={18} className="fill-[#07070A]" />
                  <span className="font-bold">{CONTENT.brand.ctaPrimary}</span>

                  {/* Shockwave Ripples */}
                  {ripples.map((r) => (
                    <span
                      key={r.id}
                      className="absolute rounded-full bg-white/40 pointer-events-none animate-ping"
                      style={{
                        left: r.x - 25,
                        top: r.y - 25,
                        width: 50,
                        height: 50,
                      }}
                    />
                  ))}
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 text-xs font-mono text-[#A0A0AA] mt-1">
                <Shield size={13} className="text-[#C6FF00]" />
                <span>NO COMMITMENT • 100% FREE GUEST PASS</span>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Spark Firework Particles */}
      {sparks.map((spark) => (
        <span
          key={spark.id}
          className="fixed rounded-full pointer-events-none z-[9999] animate-ping"
          style={{
            left: spark.x,
            top: spark.y,
            width: 6,
            height: 6,
            backgroundColor: spark.color,
            boxShadow: `0 0 10px ${spark.color}`,
            transform: `translate(${spark.vx * 0.4}px, ${spark.vy * 0.4}px)`,
            transition: 'all 0.8s cubic-bezier(0.1, 0.8, 0.3, 1)',
          }}
        />
      ))}
    </section>
  );
};
