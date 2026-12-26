/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBase: "#07070A",
        surface: "#111116",
        surfaceLight: "#1A1A22",
        volt: {
          DEFAULT: "#C6FF00",
          glow: "rgba(198, 255, 0, 0.4)",
          subtle: "rgba(198, 255, 0, 0.12)"
        },
        ember: {
          DEFAULT: "#FF4D1A",
          glow: "rgba(255, 77, 26, 0.4)",
          subtle: "rgba(255, 77, 26, 0.12)"
        },
      },
      textColor: {
        primary: "#F4F1EA",
        secondary: "#D2D0CA",
        muted: "#A0A0AA",
        volt: "#C6FF00",
        ember: "#FF4D1A",
        offwhite: "#F4F1EA",
      },
      fontFamily: {
        display: ["Anton", "sans-serif"],
        body: ["'Space Grotesk'", "sans-serif"]
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.8', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.03)' },
        },
        flicker: {
          '0%, 19%, 21%, 23%, 25%, 54%, 56%, 100%': {
            opacity: '1',
          },
          '20%, 24%, 55%': {
            opacity: '0.4',
          },
        }
      },
      animation: {
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'flicker': 'flicker 2s infinite',
      }
    },
  },
  plugins: [],
}

