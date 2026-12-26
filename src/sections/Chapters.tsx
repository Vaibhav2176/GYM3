import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { useScrollStore } from '../hooks/useScrollStore';
import { useAudioCues } from '../hooks/useAudioCues';
import { CONTENT } from '../config/content';

export const Chapters: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const setActiveChapter = useScrollStore((s) => s.setActiveChapter);
  const setChapterProgress = useScrollStore((s) => s.setChapterProgress);
  const { playSpark, playWhoosh, playChapterTransition, playHoverTick, playClick } = useAudioCues();
  const lastChapterRef = useRef<number>(-1);

  useEffect(() => {
    if (!triggerRef.current || !containerRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: triggerRef.current,
        start: 'top top',
        end: '+=200%',
        pin: containerRef.current,
        scrub: 0.4,
        onUpdate: (self) => {
          const p = self.progress;
          setChapterProgress(p);

          let newChapter = 0;
          if (p < 0.35) {
            newChapter = 0;
          } else if (p < 0.70) {
            newChapter = 1;
          } else {
            newChapter = 2;
          }

          if (newChapter !== lastChapterRef.current) {
            if (lastChapterRef.current !== -1) {
              playWhoosh();
              playSpark();
            }
            lastChapterRef.current = newChapter;
            setActiveChapter(newChapter);
            playChapterTransition(newChapter);
          }

          const chapterEls = containerRef.current?.querySelectorAll('.chapter-content');
          if (chapterEls && chapterEls.length === 3) {
            const opacity0 = p < 0.28 ? 1 : Math.max(0, 1 - (p - 0.28) / 0.08);
            const opacity1 =
              p >= 0.28 && p < 0.68
                ? Math.min(1, Math.min((p - 0.28) / 0.06, 1 - (p - 0.62) / 0.06))
                : 0;
            const opacity2 = p >= 0.64 ? Math.min(1, (p - 0.64) / 0.06) : 0;

            (chapterEls[0] as HTMLElement).style.opacity = `${opacity0}`;
            (chapterEls[1] as HTMLElement).style.opacity = `${opacity1}`;
            (chapterEls[2] as HTMLElement).style.opacity = `${opacity2}`;

            (chapterEls[0] as HTMLElement).style.pointerEvents = opacity0 > 0.5 ? 'auto' : 'none';
            (chapterEls[1] as HTMLElement).style.pointerEvents = opacity1 > 0.5 ? 'auto' : 'none';
            (chapterEls[2] as HTMLElement).style.pointerEvents = opacity2 > 0.5 ? 'auto' : 'none';
          }
        },
      });
    }, triggerRef);

    return () => ctx.revert();
  }, [setActiveChapter, setChapterProgress, playSpark, playWhoosh, playChapterTransition]);

  return (
    <div id="chapters" ref={triggerRef} className="relative w-full h-[280vh]">
      <div
        ref={containerRef}
        className="w-full h-screen sticky top-0 flex flex-col justify-center items-center px-4 sm:px-8 md:px-16 overflow-hidden pointer-events-none select-none"
      >
        {CONTENT.chapters.map((chapter, index) => {
          const isLime = chapter.accent === '#C6FF00';
          const isEmber = chapter.accent === '#FF4D1A';

          return (
            <div
              key={chapter.id}
              className="chapter-content absolute inset-0 flex flex-col justify-between py-16 sm:py-20 md:py-24 px-4 sm:px-8 md:px-16 max-w-7xl mx-auto w-full transition-opacity duration-300 z-10"
              style={{ opacity: index === 0 ? 1 : 0 }}
            >
              {/* Deep Contrast Scrim behind text for guaranteed legibility */}
              <div className="absolute inset-y-6 left-0 w-full max-w-2xl bg-[radial-gradient(ellipse_at_left,rgba(7,7,10,0.96)_0%,rgba(7,7,10,0.85)_45%,rgba(7,7,10,0.4)_75%,transparent_90%)] -z-10 pointer-events-none blur-2xl" />

              {/* Top Row: Chapter Metadata (Guaranteed separate height space) */}
              <div className="flex-shrink-0 h-10 flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                  <span
                    className={`font-mono text-xs tracking-widest px-3 py-1 rounded-sm border font-bold ${
                      isLime
                        ? 'border-[#C6FF00]/60 text-[#C6FF00] bg-[#C6FF00]/15'
                        : isEmber
                        ? 'border-[#FF4D1A]/60 text-[#FF4D1A] bg-[#FF4D1A]/15'
                        : 'border-yellow-400/60 text-yellow-300 bg-yellow-400/15'
                    }`}
                  >
                    PHASE {chapter.number}
                  </span>
                  <span className="text-xs font-mono uppercase tracking-[0.25em] text-secondary font-semibold">
                    {chapter.subtitle}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {CONTENT.chapters.map((_, i) => (
                    <div
                      key={i}
                      className={`h-2 transition-all duration-300 rounded-full ${
                        i === index
                          ? 'w-10 bg-[#C6FF00] shadow-[0_0_12px_#C6FF00]'
                          : 'w-2.5 bg-white/20'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Center Zone: Heading & Statement (No overlap with top or bottom) */}
              <div className="flex-1 my-auto flex flex-col justify-center items-start max-w-2xl py-3 z-10">
                {/* Fluid Heading with No Wrapping for single words like ENDURANCE */}
                <h2
                  className="font-display heading-nowrap text-chapter-fluid uppercase drop-shadow-[0_4px_35px_rgba(0,0,0,1)] select-none"
                  style={{
                    WebkitTextStroke: isLime
                      ? '2px #C6FF00'
                      : isEmber
                      ? '2px #FF4D1A'
                      : '2px #E0FF4F',
                    color: isLime
                      ? 'rgba(198, 255, 0, 0.85)'
                      : isEmber
                      ? 'rgba(255, 77, 26, 0.85)'
                      : 'rgba(224, 255, 79, 0.85)',
                    paintOrder: 'stroke fill',
                  }}
                >
                  {chapter.title}
                </h2>

                <p className="mt-3 sm:mt-5 text-lg sm:text-2xl md:text-3xl font-medium text-primary max-w-xl leading-snug drop-shadow-[0_2px_12px_rgba(0,0,0,1)]">
                  {chapter.statement}
                </p>

                <p className="mt-2 sm:mt-3 text-sm sm:text-base font-mono tracking-wider text-secondary">
                  {chapter.highlight}
                </p>
              </div>

              {/* Bottom Row: Telemetry (Guaranteed separate area) */}
              <div className="pointer-events-auto flex-shrink-0 h-16 flex items-end justify-between w-full border-t border-white/15 pt-3">
                <div>
                  <div className="text-[11px] sm:text-xs font-mono uppercase tracking-widest text-muted mb-0.5 font-medium">
                    {chapter.statLabel}
                  </div>
                  <div
                    className="font-display text-3xl sm:text-5xl md:text-6xl text-primary drop-shadow-xl"
                    style={{ color: chapter.accent }}
                  >
                    {chapter.stat}
                  </div>
                </div>

                <div className="flex flex-col items-end text-right">
                  <span className="text-[11px] sm:text-xs font-mono text-muted">
                    DISCIPLINE // 0{index + 1}
                  </span>
                  <span className="text-xs font-mono text-[#C6FF00] tracking-wider font-bold">
                    ACTIVE
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
