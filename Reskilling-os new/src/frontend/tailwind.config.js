import typography from "@tailwindcss/typography";
import containerQueries from "@tailwindcss/container-queries";
import animate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["index.html", "src/**/*.{js,ts,jsx,tsx,html,css}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "oklch(var(--border))",
        input: "oklch(var(--input))",
        ring: "oklch(var(--ring) / <alpha-value>)",
        background: "oklch(var(--background))",
        foreground: "oklch(var(--foreground))",
        primary: {
          DEFAULT: "oklch(var(--primary) / <alpha-value>)",
          foreground: "oklch(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "oklch(var(--secondary) / <alpha-value>)",
          foreground: "oklch(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "oklch(var(--destructive) / <alpha-value>)",
          foreground: "oklch(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "oklch(var(--muted) / <alpha-value>)",
          foreground: "oklch(var(--muted-foreground) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "oklch(var(--accent) / <alpha-value>)",
          foreground: "oklch(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "oklch(var(--popover))",
          foreground: "oklch(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "oklch(var(--card))",
          foreground: "oklch(var(--card-foreground))",
        },
        chart: {
          1: "oklch(var(--chart-1))",
          2: "oklch(var(--chart-2))",
          3: "oklch(var(--chart-3))",
          4: "oklch(var(--chart-4))",
          5: "oklch(var(--chart-5))",
        },
        sidebar: {
          DEFAULT: "oklch(var(--sidebar))",
          foreground: "oklch(var(--sidebar-foreground))",
          primary: "oklch(var(--sidebar-primary))",
          "primary-foreground": "oklch(var(--sidebar-primary-foreground))",
          accent: "oklch(var(--sidebar-accent))",
          "accent-foreground": "oklch(var(--sidebar-accent-foreground))",
          border: "oklch(var(--sidebar-border))",
          ring: "oklch(var(--sidebar-ring))",
        },
        // Deep Navy + Indigo/Violet palette
        ink: "#0A0F1E",
        deep: "#060B18",
        "card-dark": "#111827",
        neon: "#00E5A0",
        electric: "#3B82F6",
        indigo: "#6366F1",
        violet: "#8B5CF6",
        plasma: "#FF6B6B",
      },
      fontFamily: {
        syne: ["Syne", "sans-serif"],
        dmSans: ["DM Sans", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgba(0,0,0,0.05)",
        "neon-sm": "0 0 8px rgba(0,229,160,0.5)",
        "neon-md": "0 0 20px rgba(0,229,160,0.4), 0 0 40px rgba(0,229,160,0.2)",
        "indigo-sm": "0 0 8px rgba(99,102,241,0.5)",
        "indigo-md": "0 0 20px rgba(99,102,241,0.4), 0 0 40px rgba(99,102,241,0.2)",
        "violet-sm": "0 0 8px rgba(139,92,246,0.5)",
        "violet-md": "0 0 20px rgba(139,92,246,0.4), 0 0 40px rgba(139,92,246,0.2)",
        "electric-sm": "0 0 8px rgba(59,130,246,0.5)",
        "electric-md": "0 0 20px rgba(59,130,246,0.4)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 8px rgba(99,102,241,0.3)" },
          "50%": { boxShadow: "0 0 24px rgba(99,102,241,0.8), 0 0 48px rgba(99,102,241,0.4)" },
        },
        indigoPulse: {
          "0%, 100%": { boxShadow: "0 0 10px rgba(99,102,241,0.4), 0 0 20px rgba(139,92,246,0.2)" },
          "50%": { boxShadow: "0 0 24px rgba(99,102,241,0.8), 0 0 48px rgba(139,92,246,0.5)" },
        },
        scanLine: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% center" },
          "100%": { backgroundPosition: "200% center" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        glowPulse: {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
        ultraProGlow: {
          "0%, 100%": { boxShadow: "0 0 8px rgba(139,92,246,0.5), 0 0 16px rgba(99,102,241,0.3)" },
          "50%": { boxShadow: "0 0 20px rgba(139,92,246,0.9), 0 0 40px rgba(99,102,241,0.6)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        float: "float 4s ease-in-out infinite",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "indigo-pulse": "indigoPulse 2s ease-in-out infinite",
        "scan-line": "scanLine 2s linear infinite",
        shimmer: "shimmer 3s linear infinite",
        "slide-up": "slideUp 0.5s ease-out forwards",
        "glow-pulse": "glowPulse 3s ease-in-out infinite",
        "ultra-pro-glow": "ultraProGlow 2s ease-in-out infinite",
      },
    },
  },
  plugins: [typography, containerQueries, animate],
};
