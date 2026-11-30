import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  darkMode: 'class',
  content: [
    './app/components/**/*.{vue,js,ts}',
    './app/layouts/**/*.vue',
    './app/pages/**/*.vue',
    './app/app.vue',
    './app/error.vue',
    './shared/**/*.{ts,vue}',
    './app/data/**/*.ts'
  ],
  theme: {
    extend: {
      colors: {
        bg: 'var(--rc-bg)',
        surface: 'var(--rc-surface)',
        'surface-2': 'var(--rc-surface-2)',
        'surface-3': 'var(--rc-surface-3)',
        navy: 'var(--rc-navy)',
        line: 'var(--rc-border)',
        'line-strong': 'var(--rc-border-strong)',
        ink: 'var(--rc-text)',
        muted: 'var(--rc-text-muted)',
        subtle: 'var(--rc-text-subtle)',
        lime: {
          DEFAULT: '#D4FF54',
          deep: '#B7E63B',
          ink: '#0A0D0F',
          soft: 'var(--rc-accent-soft)',
          text: 'var(--rc-accent-text)'
        },
        positive: '#5CE1A0',
        negative: '#FF6B6B',
        warning: '#FFB84D',
        info: '#6FA8FF'
      },
      fontFamily: {
        sans: [
          '"Inter var"',
          'Inter',
          '"SF Pro Text"',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif'
        ],
        display: [
          '"SF Pro Display"',
          '"Inter var"',
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'sans-serif'
        ],
        mono: ['"SF Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace']
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem', letterSpacing: '0.04em' }],
        '3xl': ['1.75rem', { lineHeight: '2.125rem', letterSpacing: '-0.02em' }],
        '4xl': ['2.125rem', { lineHeight: '2.5rem', letterSpacing: '-0.03em' }],
        '5xl': ['2.75rem', { lineHeight: '3.1rem', letterSpacing: '-0.035em' }],
        '6xl': ['3.5rem', { lineHeight: '3.8rem', letterSpacing: '-0.04em' }],
        '7xl': ['4.5rem', { lineHeight: '4.8rem', letterSpacing: '-0.045em' }]
      },
      borderRadius: {
        '4xl': '1.75rem',
        '5xl': '2.25rem'
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(255,255,255,0.03) inset, 0 18px 40px -28px rgba(0,0,0,0.85)',
        lift: '0 24px 60px -32px rgba(0,0,0,0.9)',
        glow: '0 0 0 1px rgba(212,255,84,0.28), 0 18px 50px -18px rgba(212,255,84,0.35)',
        sheet: '0 -24px 60px -24px rgba(0,0,0,0.8)'
      },
      backgroundImage: {
        'grid-fade':
          'linear-gradient(to right, var(--rc-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--rc-grid) 1px, transparent 1px)',
        'lime-glow': 'radial-gradient(60% 60% at 50% 40%, rgba(212,255,84,0.16), transparent 70%)'
      },
      backgroundSize: {
        grid: '44px 44px'
      },
      spacing: {
        'safe-t': 'env(safe-area-inset-top)',
        'safe-b': 'env(safe-area-inset-bottom)'
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.22, 1, 0.36, 1)'
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translate3d(0,0,0)' },
          '50%': { transform: 'translate3d(0,-10px,0)' }
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' }
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.7' },
          '70%': { transform: 'scale(1.6)', opacity: '0' },
          '100%': { transform: 'scale(1.6)', opacity: '0' }
        },
        'slide-up': {
          from: { transform: 'translateY(12px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' }
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' }
        },
        'scan-line': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(400%)' }
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' }
        },
        'bar-bounce': {
          '0%,100%': { transform: 'scaleY(0.35)' },
          '50%': { transform: 'scaleY(1)' }
        }
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 1.6s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 2.4s ease-out infinite',
        'slide-up': 'slide-up 0.4s cubic-bezier(0.22,1,0.36,1) both',
        'fade-in': 'fade-in 0.35s ease-out both',
        'scan-line': 'scan-line 3.2s linear infinite',
        'spin-slow': 'spin-slow 18s linear infinite',
        'bar-bounce': 'bar-bounce 1.1s ease-in-out infinite'
      }
    }
  },
  plugins: []
}
