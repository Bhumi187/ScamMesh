/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        white: '#F1EFE8',
        base: {950:'#101315',900:'#191F21',850:'#1C2325',800:'#20282A',700:'#2D3739',600:'#404C4E'},
        slate: {100:'#EAE8E1',200:'#DDDBD3',300:'#C6C5BD',400:'#A3A69F',500:'#80857F',600:'#5C625E'},
        accent: {200:'#E6FBC0',300:'#D8F99A',400:'#C6F36A',500:'#B5E255',600:'#94BF3C'}, cyan2: {300:'#8FDDD0',400:'#6FD0BE',500:'#54C6B2',600:'#3A9C8C'}, intel: {300:'#8FDDD0',400:'#6FD0BE',500:'#54C6B2',600:'#3A9C8C'}, danger: {300:'#FFA8A8',400:'#FF8585',500:'#FF6B6B',600:'#E05252'},
        warn: {300:'#F2D58A',400:'#E8C263',500:'#D9A93F',600:'#B88A2A'},
        ok: {400:'#6FD0BE',500:'#54C6B2'},
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SF Mono', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.4), 0 8px 24px -12px rgba(0,0,0,0.6)',
        glow: '0 0 24px -6px rgba(198,243,106,0.18)',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '0.5' },
          '50%': { opacity: '1' },
        },
        shimmer: {
          from: { backgroundPosition: '200% 0' },
          to: { backgroundPosition: '-200% 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        'pulse-soft': 'pulse-soft 2.4s ease-in-out infinite',
        shimmer: 'shimmer 2s linear infinite',
      },
    },
  },
  plugins: [],
};
