export const THEME = {
  colors: {
    base: "#07070A",
    surface: "#111116",
    surfaceLight: "#1A1A24",
    surfaceBorder: "#272733",
    voltLime: "#C6FF00",
    voltLimeGlow: "rgba(198, 255, 0, 0.45)",
    voltLimeSubtle: "rgba(198, 255, 0, 0.12)",
    ember: "#FF4D1A",
    emberGlow: "rgba(255, 77, 26, 0.45)",
    emberSubtle: "rgba(255, 77, 26, 0.12)",
    offWhite: "#F4F1EA",
    muted: "#8A8A93",
    darkAccent: "#16161E"
  },
  fonts: {
    display: "'Anton', sans-serif",
    body: "'Space Grotesk', sans-serif"
  },
  timings: {
    preloaderDuration: 2.4, // seconds
    defaultTransition: 0.8,
    hoverSpring: { damping: 15, stiffness: 180 }
  }
} as const;

