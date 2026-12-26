import React, { useEffect } from 'react';
import { initLenis } from './lib/lenis';
import { useScrollStore } from './hooks/useScrollStore';
import { CanvasContainer } from './3d/CanvasContainer';
import { CustomCursor } from './components/CustomCursor';
import { HoldToCharge } from './components/HoldToCharge';
import { VerticalScrollTracker } from './components/VerticalScrollTracker';
import { SectionTransitionCuts } from './components/SectionTransitionCuts';
import { Preloader } from './sections/Preloader';
import { Navbar } from './sections/Navbar';
import { Hero } from './sections/Hero';
import { Chapters } from './sections/Chapters';
import { TunnelSection } from './sections/TunnelSection';
import { Programs } from './sections/Programs';
import { Stats } from './sections/Stats';
import { Trainers } from './sections/Trainers';
import { Transformations } from './sections/Transformations';
import { Membership } from './sections/Membership';
import { FinalCTA } from './sections/FinalCTA';
import { Footer } from './sections/Footer';

export function App() {
  const setProgress = useScrollStore((s) => s.setProgress);
  const setVelocity = useScrollStore((s) => s.setVelocity);
  const setDirection = useScrollStore((s) => s.setDirection);

  useEffect(() => {
    const lenis = initLenis();

    const onScroll = () => {
      const scrollY = window.scrollY;
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = totalScroll > 0 ? scrollY / totalScroll : 0;
      setProgress(progress);

      if (lenis) {
        setVelocity(lenis.velocity);
        setDirection(lenis.direction === -1 ? -1 : 1);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [setProgress, setVelocity, setDirection]);

  return (
    <div className="relative min-h-screen bg-[#07070A] text-[#F4F1EA] selection:bg-[#C6FF00] selection:text-[#07070A]">
      {/* 0-100 Preloader */}
      <Preloader />

      {/* Global Cinematic Film Grain Overlay */}
      <div className="grain-overlay" />

      {/* Custom Electric Cursor */}
      <CustomCursor />

      {/* Hold Anywhere to Charge Voltage Mechanic */}
      <HoldToCharge />

      {/* Vertical Lightning Bolt Progress & Quick Chapter Access */}
      <VerticalScrollTracker />

      {/* Cinematic Section Transition Cuts & Shockwave Ring Wipes */}
      <SectionTransitionCuts />

      {/* Persistent Fullscreen 3D Scene */}
      <CanvasContainer />

      {/* Navigation Header */}
      <Navbar />

      {/* DOM Cinematic Scroll-Driven Experience */}
      <main className="relative z-10 w-full overflow-hidden">
        <Hero />
        <Chapters />
        <TunnelSection />
        <Programs />
        <Stats />
        <Trainers />
        <Transformations />
        <Membership />
        <FinalCTA />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default App;

