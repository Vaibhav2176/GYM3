import React from 'react';
import { Check, Zap, Crown } from 'lucide-react';
import { scrollTo } from '../lib/lenis';
import { useAudioCues } from '../hooks/useAudioCues';
import { CONTENT } from '../config/content';

export const Membership: React.FC = () => {
  const { playClick, playWhoosh, playMetallicHover, playPowerUp, playHoverTick } = useAudioCues();

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotX = ((y - centerY) / centerY) * -6;
    const rotY = ((x - centerX) / centerX) * 6;

    card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.02, 1.02, 1.02)`;
  };

  const handleCardMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform =
      'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  };

  return (
    <section
      id="membership"
      className="relative w-full py-28 px-6 md:px-16 overflow-hidden bg-[#07070A]/85 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#C6FF00] block mb-2 font-semibold">
            MEMBERSHIP TIERS
          </span>
          <h2 className="font-display text-section-fluid text-primary tracking-tight">
            JOIN <span className="text-stroke-volt inline-block">VOLTFORGE</span>
          </h2>
          <p className="mt-3 max-w-xl mx-auto text-base text-secondary font-normal">
            No lock-in contracts. Upgrade or pause anytime with our front desk or mobile app.
          </p>
        </div>

        {/* 3 Tier Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch pt-2">
          {CONTENT.pricing.map((tier) => {
            const isFeatured = tier.featured;

            return (
              <div
                key={tier.id}
                onMouseMove={handleCardMouseMove}
                onMouseLeave={handleCardMouseLeave}
                onMouseEnter={() => {
                  if (isFeatured) {
                    playPowerUp();
                  } else {
                    playMetallicHover();
                  }
                }}
                className={`relative rounded-2xl p-8 sm:p-10 flex flex-col justify-between transition-all duration-300 backdrop-blur-xl border ${
                  isFeatured
                    ? 'bg-[#12121A] border-[#C6FF00] shadow-[0_0_40px_rgba(198,255,0,0.2)] lg:-translate-y-3 z-10'
                    : 'bg-[#0E0E14] border-white/15 hover:border-white/35'
                }`}
                style={{
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Featured Badge */}
                {isFeatured && (
                  <>
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-[#161622] border-2 border-[#C6FF00] text-[#C6FF00] font-display text-xs tracking-widest uppercase font-bold shadow-[0_0_20px_rgba(198,255,0,0.5)] flex items-center gap-1.5">
                      <Crown size={14} className="text-[#C6FF00]" />
                      <span>{tier.badge}</span>
                    </div>
                    <div className="absolute inset-0 -z-10 rounded-2xl bg-[radial-gradient(ellipse_at_top,rgba(198,255,0,0.12)_0%,transparent_70%)] pointer-events-none" />
                  </>
                )}

                {/* Card Header & Price */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-display text-3xl sm:text-4xl text-primary tracking-wide">
                      {tier.name}
                    </h3>
                    <span className="text-xs font-mono text-muted tracking-wider uppercase font-medium">
                      {tier.tagline}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2 mt-5 mb-8 pb-6 border-b border-white/10">
                    <span className="font-mono text-xl text-[#C6FF00] font-bold">₹</span>
                    <span className="font-display text-5xl sm:text-6xl text-primary tracking-tight tabular-nums">
                      {tier.price}
                    </span>
                    <span className="text-sm font-mono text-muted">
                      / month
                    </span>
                  </div>

                  {/* Feature Checklist */}
                  <ul className="space-y-4 mb-8">
                    {tier.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm sm:text-base font-normal leading-relaxed text-secondary">
                        <div
                          className={`mt-0.5 p-1 rounded-full flex-shrink-0 ${
                            isFeatured
                              ? 'bg-[#C6FF00] text-[#07070A]'
                              : 'bg-white/15 text-[#C6FF00]'
                          }`}
                        >
                          <Check size={12} strokeWidth={3} />
                        </div>
                        <span className="text-secondary">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Card CTA (min 48px height) */}
                <a
                  href="#join"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo('#join');
                    playClick();
                    playWhoosh();
                  }}
                  className={`w-full py-4 rounded-sm font-display text-center text-sm tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-2 min-h-[48px] ${
                    isFeatured
                      ? 'bg-[#C6FF00] text-[#07070A] hover:bg-[#F4F1EA] shadow-[0_0_25px_rgba(198,255,0,0.35)] font-bold'
                      : 'bg-[#181822] text-[#F4F1EA] hover:bg-[#222230] hover:text-[#C6FF00] border border-white/15'
                  }`}
                >
                  <Zap size={15} className={isFeatured ? 'fill-[#07070A]' : 'text-[#C6FF00]'} />
                  <span>{tier.cta}</span>
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
