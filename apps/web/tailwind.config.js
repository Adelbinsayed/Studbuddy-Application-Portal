/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#2D2D92',       // International Klein Blue
          'primary-hover': '#222275',
          accent: '#FCB940',        // Xanthous Gold
          'accent-hover': '#e09f29',
          surface: '#FCFDFB',       // Soft Pure White
          text: '#081E25',          // Dark Slate Navy
          muted: '#536368',
          success: '#D7E371',       // Lime Green / Pear
          alert: '#F16C4F',         // Coral / Tangerine
          bgSubtle: '#F4F6F8',
          border: '#E2E8F0',
        },
      },
      fontFamily: {
        jakarta: ['"Plus Jakarta Sans"', 'sans-serif'],
        satoshi: ['"Satoshi"', 'sans-serif'],
      },
      borderRadius: {
        sm: '6px',
        md: '10px',
        lg: '16px',
        pill: '9999px',
      },
      boxShadow: {
        sm: '0 2px 4px rgba(8, 30, 37, 0.05)',
        md: '0 4px 12px rgba(8, 30, 37, 0.08)',
        lg: '0 12px 24px rgba(8, 30, 37, 0.12)',
        glass: '0 8px 32px 0 rgba(45, 45, 146, 0.10)',
      },
    },
  },
  plugins: [],
};
