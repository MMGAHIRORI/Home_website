import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        saffron: {
          DEFAULT: "#E87516",
          deep: "#B94B12",
          soft: "#F7A34B",
          wash: "#FDF0DF",
        },
        gold: {
          DEFAULT: "#D6A64F",
          light: "#EBCB8A",
          pale: "#F5E6C8",
          dark: "#A97A28",
        },
        cream: {
          DEFAULT: "#FFF8EA",
          deep: "#F9EEDB",
          light: "#FFFCF5",
        },
        maroon: {
          DEFAULT: "#702B2B",
          deep: "#4A1C1C",
          light: "#8A3A34",
        },
        ink: "#25201B",
        muted: "#6E6257",
        line: "#E7D7B8",
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        heading: ["var(--font-heading)", "Georgia", "serif"],
        devanagari: ["Noto Sans Devanagari", "sans-serif"],
      },
      fontSize: {
        "display-sm": ["clamp(2rem, 4vw, 3rem)", { lineHeight: "1.18" }],
        "display-md": ["clamp(2.35rem, 5vw, 4rem)", { lineHeight: "1.13" }],
        "display-lg": ["clamp(2.7rem, 6.2vw, 5.3rem)", { lineHeight: "1.08" }],
      },
      boxShadow: {
        soft: "0 20px 60px -28px rgba(74, 28, 28, 0.22)",
        card: "0 16px 40px -24px rgba(74, 28, 28, 0.28)",
        gold: "0 18px 40px -24px rgba(169, 122, 40, 0.5)",
      },
      backgroundImage: {
        "gold-line":
          "linear-gradient(90deg, transparent, rgba(214,166,79,0.7), transparent)",
        "saffron-glow":
          "radial-gradient(circle at 50% 20%, rgba(232,117,22,0.16), transparent 65%)",
        "cream-paper":
          "radial-gradient(circle at 15% 10%, rgba(214,166,79,0.12), transparent 28%), radial-gradient(circle at 85% 80%, rgba(232,117,22,0.08), transparent 34%)",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.75rem",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "soft-pulse": {
          "0%, 100%": { opacity: "0.55", transform: "scale(1)" },
          "50%": { opacity: "0.9", transform: "scale(1.04)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both",
        "soft-pulse": "soft-pulse 7s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 8s linear infinite",
      },
      maxWidth: {
        prose: "68ch",
      },
    },
  },
  plugins: [],
};

export default config;
