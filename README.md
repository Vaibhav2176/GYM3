# VOLTFORGE — Cinematic 3D Experience

> *"Forge Your Voltage."*  
> A high-voltage, scroll-driven 3D web experience where raw iron meets electric energy. Engineered with Three.js, React Three Fiber, GSAP ScrollTrigger, Lenis, and Tailwind CSS.

---

## ⚡ Live Features & Highlights

1. **Continuous 3D Narrative Canvas**: Single full-screen `<Canvas>` positioned persistently behind the DOM, driven by smooth scroll progress ($p \in [0, 1]$) along a 3D CatmullRom spline with velocity-reactive camera FOV warp, chromatic aberration, and camera shake.
2. **Procedural 3D Geometry & Shaders**:
   - **Hero & Strength**: Olympic Barbell with knurled grip, calibrated bumper plates, and procedural electric arc lightning.
   - **Hexagonal Weight Plate Logo Mark**: 3D extruded hexagonal plate with lightning bolt cutout and additive blooming arc ring.
   - **Power (Chapter 2)**: Heavy cast-iron kettlebell with procedural voronoi ember fissures and pulsing heat glow.
   - **Endurance (Chapter 3)**: Dual dynamic oscillating battle ropes and knurled hex dumbbells.
   - **Hyper-Corridor Tunnel**: Speed rack silhouettes and neon light strips rushing past with velocity-reactive motion stretch.
   - **Atmospheric Particles & Ground**: 1,200 instanced chalk dust & ember particles drifting with turbulence, grounded by a dark specular industrial gym floor.
3. **Micro-Interactions & Motion**:
   - Custom electric cursor with smooth trailing magnetic ring.
   - 3D card tilts with cursor-following radial light sweeps.
   - Interactive Before/After slider with laser divider.
   - Dual-row infinite marquee testimonials.
   - Synthesized Web Audio API sound design (bass hits, sparks, whooshes) with zero external media files.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ (tested on Node v24)
- npm or pnpm

### Installation
```bash
# 1. Install dependencies
npm install

# 2. Start the local development server
npm run dev

# 3. Build for production
npm run build

# 4. Preview the production build
npm run preview
```

---

## 🛠️ Configuration & Customization

All copy, gym programs, pricing, trainers, theme colors, and timings are decoupled into `/src/config`:

### 1. Brand Content & Copy (`src/config/content.ts`)
Edit gym hours, pricing tiers, trainer profiles, testimonials, stats, and chapter statements:
```typescript
export const CONTENT = {
  brand: {
    name: "VOLTFORGE",
    tagline: "Forge Your Voltage.",
    location: "Flagship Studio, India",
    hours: {
      weekday: "Mon - Sat: 5:00 AM - 11:00 PM",
      weekend: "Sun: 7:00 AM - 8:00 PM"
    },
    ctaPrimary: "Claim Free Trial",
    ctaSecondary: "Explore Programs"
  },
  // Pricing tiers, trainer bios, testimonials, etc...
};
```

### 2. Palette & Timings (`src/config/theme.ts`)
Adjust the Volt Lime, Ember Red, Base, or Surface colors:
```typescript
export const THEME = {
  colors: {
    base: "#07070A",
    surface: "#111116",
    voltLime: "#C6FF00",
    ember: "#FF4D1A",
    offWhite: "#F4F1EA",
    muted: "#8A8A93"
  }
};
```

### 3. Swapping Procedural 3D Assets with Real `.glb` Models (`src/config/modelsConfig.ts`)
All 3D assets are 100% procedural out-of-the-box so the app runs with zero external asset files. To swap in custom `.glb` models:
1. Place your model in `/public/models/barbell.glb`
2. In `src/config/modelsConfig.ts`, update:
```typescript
heroBarbell: {
  useCustomGlb: true,
  glbPath: "/models/barbell.glb",
  scale: [1, 1, 1],
  positionOffset: [0, 0, 0]
}
```

---

## 🎵 Web Audio Engine & Soundscape

VOLTFORGE features a 100% procedural, real-time synthesized soundscape powered by the Web Audio API — requiring **zero external audio files** and incurring zero network latency:

### 1. Architecture & Mixer Buses
* **5-Bus Mixer**: `Master`, `Ambient`, `Music`, `SFX`, and `UI` buses.
* **Brickwall Limiter**: A `DynamicsCompressorNode` on the `Master` bus (`threshold: -4dB`, `ratio: 12:1`, `attack: 3ms`) guarantees that high-intensity transients, bass drops, and rapid clicks never cause digital clipping or speaker distortion.
* **Autoplay Compliance**: AudioContext initializes only upon explicit user gesture at the Preloader ("ENTER WITH SOUND" vs "ENTER SILENT") with an iOS Safari unlocking routine.
* **Tab Visibility Detection**: Automatically fades out all audio via gain ramping when the browser tab loses focus, and restores it smoothly upon return.

### 2. Scroll-Reactive Signature Feature
* **Dynamic Ambient Drone**: A low, evolving pad composed of dual detuned oscillators (A1, $\pm 6$ cents) and sub-bass (A0, 27.5 Hz) passing through a resonant 24dB low-pass filter.
* **Velocity Modulation**: As scroll velocity accelerates, the filter cutoff smoothly sweeps from 160 Hz up to 980 Hz, detuning widens, and a bandpass-filtered noise wind layer swells in volume and frequency. When scrolling stops, an exponential decay returns the soundscape to calm.
* **Accessibility**: Respects `prefers-reduced-motion` by reducing scroll-reactive intensity scaling.

### 3. Scene-by-Scene Audio Map
| Scene / Interaction | Sound Type & Synthesis Parameters |
| :--- | :--- |
| **Preloader** | Frequency-sweeping electric charge (80 Hz $\to$ 460 Hz) followed by a heavy sub-bass drop (140 Hz $\to$ 28 Hz) and metallic slam. |
| **Hero** | 60 Hz electric power hum, micro-crackles on lightning arcs, and crystalline shimmer chord on title reveal. |
| **Chapters** | Chapter 0 (Strength): heavy sub-bass drone hit. Chapter 1 (Power): metallic strike & clang overtone. Chapter 2 (Endurance): pulsing rhythmic bass. |
| **Corridor Tunnel** | Bandpass doppler pass (800 Hz) on light-strip checkpoints with scroll-scaled air rush. |
| **Programs** | Soft tactile card-tick on deck scroll; unique hover tones per program (HIIT double pulse, Yoga 528 Hz singing bowl, Boxing punch thud, Strength metallic clink). |
| **Power Numbers** | Rapid mechanical odometer ticks (throttled) and bright bell chime (E6, 1318 Hz) + spark on completion. |
| **Trainers** | Soft airy bandpass light-sweep swoosh on card hover. |
| **Transformations** | Continuous resonant sine glide (220 Hz $\to$ 550 Hz) tracking slider percentage, with snap click on release. |
| **Membership** | Brushed metallic hover on standard tiers; rising dual-tone power-up on featured Elite tier. |
| **Final CTA** | Deep cinematic sub swell on section entry; shockwave impact boom on CTA click; two-tone confirmation chime on form submit. |
| **Back to Top** | Upward frequency sweep (140 Hz $\to$ 980 Hz) ending in an electric spark burst. |
| **Global UI** | Subtle soft clicks (820 Hz) and micro hover ticks (1200 Hz, -22dB). |

### 4. Adjusting Audio & Volumes
* Default master volume is set to `0.6` in [`src/audio/AudioEngine.ts`](file:///d:/Projects/Web%20Dev/GYM3/src/audio/AudioEngine.ts).
* Bus levels (`ambientBus`, `musicBus`, `sfxBus`, `uiBus`) and synth frequencies can be tuned directly in [`src/audio/AudioEngine.ts`](file:///d:/Projects/Web%20Dev/GYM3/src/audio/AudioEngine.ts).
* State is managed through Zustand in [`src/hooks/useScrollStore.ts`](file:///d:/Projects/Web%20Dev/GYM3/src/hooks/useScrollStore.ts), with automatic persistence to `localStorage`.

---

## 📷 Trainer Photo Credits & Licensing

All trainer portraits are sourced under the free-to-use Unsplash license, optimized as local WebP assets under 120KB in `/public/trainers/`:

* **Coach 01 (Arjun 'The Anvil')**: Photo by [Karsten Winegeart on Unsplash](https://unsplash.com/photos/oHG6Toc2Io8) — Strength & Olympic lifting with Olympic barbell and chalk dust.
* **Coach 02 (Meera 'Voltage')**: Photo by [Danielle Cerullo on Unsplash](https://unsplash.com/photos/CQfNt66_qYc) — High-intensity interval conditioning with battle ropes.
* **Coach 03 (Kabir 'Ironhand')**: Photo by [Attila Szabo on Unsplash](https://unsplash.com/photos/wU6wI7pQO8Y) — Boxing and fight fitness in fighting stance with gloves.
* **Coach 04 (Ananya 'Flow')**: Photo by [Kike Vega on Unsplash](https://unsplash.com/photos/F2qh3yjz6Jk) — Functional mobility and athletic yoga flow.

---

## 📂 Architecture

```
src/
├── 3d/
│   ├── CanvasContainer.tsx       # Fullscreen fixed R3F Canvas
│   ├── Scene.tsx                 # 3D master scene & chapter morph orchestrator
│   ├── CameraRig.tsx             # CatmullRom spline path + velocity shake/warp
│   ├── EnvironmentLighting.tsx  # Dynamic lime & ember rim lights
│   ├── objects/
│   │   ├── HexPlateLogo3D.tsx    # Procedural 3D hex plate + bolt cutout
│   │   ├── OlympicBarbell3D.tsx  # Brushed steel bar, knurling & calibrated plates
│   │   ├── Kettlebell3D.tsx      # Cast iron bell with ember heat fissures
│   │   ├── BattleRopes3D.tsx     # Dynamic procedural oscillating battle ropes
│   │   ├── CorridorTunnel3D.tsx  # High-speed gym corridor silhouettes & neon strips
│   │   ├── ParticleField3D.tsx   # Instanced chalk dust, sparks & embers
│   │   └── GroundReflector3D.tsx # Dark specular floor with grid markings
│   ├── shaders/
│   │   ├── lightningArcShader.ts # Electric arcs crawling on steel
│   │   └── emberHeatShader.ts    # Forge heat dispersion on cast iron
│   └── postfx/
│       └── PostProcessingEffects.tsx # Bloom, chromatic aberration, vignette, noise
├── components/
│   ├── CustomCursor.tsx          # Electric dot + trailing magnetic ring
│   └── LogoMark.tsx              # Inline SVG hexagonal plate with lightning bolt
├── config/
│   ├── content.ts                # All copy, chapters, programs, stats, trainers, pricing
│   ├── theme.ts                  # Palette and animation timings
│   └── modelsConfig.ts           # Procedural toggle and .glb manifest
├── hooks/
│   ├── useScrollStore.ts         # Zustand store for scroll progress, velocity, chapter
│   ├── useAudioCues.ts           # Web Audio API synthesizers (whoosh, spark, bass hit)
│   └── useMousePosition.ts       # Normalized mouse coordinates
├── lib/
│   ├── lenis.ts                  # Lenis smooth scroll engine
│   └── gsap.ts                   # GSAP ScrollTrigger setup
├── sections/
│   ├── Preloader.tsx             # 0-100 counter + charging plate + slam reveal
│   ├── Navbar.tsx                # Glass header, audio toggle, magnetic links
│   ├── Hero.tsx                  # Masked split-text Anton title, live badges, CTAs
│   ├── Chapters.tsx              # Pinned 350vh chapter morphs (Strength, Power, Endurance)
│   ├── TunnelSection.tsx         # Parallax depth typography overlay
│   ├── Programs.tsx              # Horizontal pinned deck with 3D tilt & shaders
│   ├── Stats.tsx                 # Odometer counters + spark bursts
│   ├── Trainers.tsx              # Clip-path silhouette cards with lighting sweeps
│   ├── Transformations.tsx       # Before/After slider + twin infinite marquee
│   ├── Membership.tsx            # 3D tier cards with glowing borders & halo
│   ├── FinalCTA.tsx              # "YOUR MOVE." + shockwave ripple button
│   └── Footer.tsx                # Oversized wordmark & back-to-top lightning jump
└── styles/
    └── index.css                 # Tailwind, custom scrollbars, grain overlay, fonts
```

