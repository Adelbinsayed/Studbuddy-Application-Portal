/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Departure Hall Tokens
        paper: '#F2F4ED',
        'paper-deep': '#E6EADF',
        'paper-warm': '#ECEEE4',
        ink: '#0A1B22',
        'ink-soft': '#3C4F57',
        'ink-faint': '#6B7D84',
        navy: '#0F3140',
        board: '#0B2129',
        boardline: '#1C3A45',
        amber: {
          DEFAULT: '#F4B53F',
          deep: '#D99A1B',
          pale: '#FBECCB',
        },
        stamp: '#1A7A52',
        stampred: '#C7402E',
        linex: 'rgba(10, 27, 34, 0.16)',
        // Preserved Brand Tokens (backwards compatible across all 4 portals)
        brand: {
          DEFAULT: '#2D2D92',
          primary: '#2D2D92',
          'primary-hover': '#222275',
          'bright': '#5050C9',
          accent: '#F4B53F',
          'accent-hover': '#D99A1B',
          surface: '#F2F4ED',
          text: '#0A1B22',
          muted: '#3C4F57',
          success: '#1A7A52',
          alert: '#C7402E',
          bgSubtle: '#ECEEE4',
          border: 'rgba(10, 27, 34, 0.16)',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        body: ['"Archivo"', '"Satoshi"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
        jakarta: ['"Plus Jakarta Sans"', '"Archivo"', 'sans-serif'],
        satoshi: ['"Archivo"', '"Satoshi"', 'sans-serif'],
      },
      borderRadius: {
        sm: '6px',
        md: '10px',
        lg: '14px',
        pill: '9999px',
      },
      boxShadow: {
        sm: '0 2px 4px rgba(10, 27, 34, 0.05)',
        md: '0 4px 12px rgba(10, 27, 34, 0.08)',
        lg: '0 12px 24px rgba(10, 27, 34, 0.12)',
        glass: '0 8px 32px 0 rgba(45, 45, 146, 0.10)',
        ticket: '0 1px 0 rgba(10, 27, 34, 0.05), 0 18px 34px -22px rgba(10, 27, 34, 0.45)',
        hard: '5px 5px 0 0 rgba(10, 27, 34, 0.92)',
        'hard-amber': '5px 5px 0 0 rgba(244, 181, 63, 0.95)',
        lift: '0 24px 48px -24px rgba(10, 27, 34, 0.4)',
      },
    },
  },
  plugins: [],
};
