import type { Config } from 'tailwindcss';
import animate from 'tailwindcss-animate';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'hsl(var(--bg))',
        card: 'hsl(var(--card))',
        text: 'hsl(var(--text))',
        muted: 'hsl(var(--muted))',
        line: 'hsl(var(--line))',
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          2: 'hsl(var(--accent2))'
        },
        good: 'hsl(var(--good))',
        bad: 'hsl(var(--bad))',
        warn: 'hsl(var(--warn))'
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem'
      },
      boxShadow: {
        glow: '0 0 0 1px hsl(var(--line)), 0 10px 30px rgba(0,0,0,.25)',
        card: '0 10px 30px rgba(0,0,0,.20)'
      },
      keyframes: {
        floaty: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' }
        }
      },
      animation: {
        floaty: 'floaty 6s ease-in-out infinite'
      }
    }
  },
  plugins: [animate]
} satisfies Config;
