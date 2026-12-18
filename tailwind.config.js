/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Semantic tokens resolved by CSS variables in index.css (light default, .dark overrides).
        obsidian: {
          950: 'rgb(var(--c-bg) / <alpha-value>)',
          900: 'rgb(var(--c-bg-raised) / <alpha-value>)',
          850: 'rgb(var(--c-bg-raised) / <alpha-value>)',
        },
        surface: {
          DEFAULT: 'rgb(var(--c-surface) / <alpha-value>)',
          raised: 'rgb(var(--c-surface-2) / <alpha-value>)',
        },
        ink: {
          DEFAULT: 'rgb(var(--c-text) / <alpha-value>)',
          muted: 'rgb(var(--c-text-muted) / <alpha-value>)',
          faint: 'rgb(var(--c-text-faint) / <alpha-value>)',
        },
        hairline: 'rgb(var(--c-border) / <alpha-value>)',
        // Warm accents, fixed across themes.
        accent: {
          DEFAULT: '#EA580C', // orange — primary brand accent
          soft: '#FB923C',
        },
        emerald: { DEFAULT: '#CA8A04' }, // yellow — healthy
        amber: { DEFAULT: '#EA580C' }, // orange — at risk
        crimson: { DEFAULT: '#DC2626' }, // red — critical
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        // Slightly enlarged editorial scale for readability.
        xs: ['0.8125rem', { lineHeight: '1.5' }], // 13px
        sm: ['0.9375rem', { lineHeight: '1.55' }], // 15px
        base: ['1.0625rem', { lineHeight: '1.6' }], // 17px
      },
      animation: {
        'pulse-dot': 'pulseDot 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-up': 'fadeUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-in': 'fadeIn 0.2s ease-out both',
        shimmer: 'shimmer 2.4s linear infinite',
        marquee: 'marquee 36s linear infinite',
      },
      keyframes: {
        pulseDot: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.35', transform: 'scale(0.8)' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        shimmer: {
          from: { backgroundPosition: '200% 0' },
          to: { backgroundPosition: '-200% 0' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
