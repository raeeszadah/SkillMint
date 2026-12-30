/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0F172A',
          light: '#1E293B',
          muted: '#334155',
          bg: '#E8ECF5',
        },
        'primary-blue': {
          DEFAULT: '#2563EB',
          dark: '#1D4ED8',
          light: '#DBEAFE',
        },
        mint: {
          DEFAULT: '#10B981',
          dark: '#059669',
          light: '#D1FAE5',
        },
        surface: {
          bg: '#F8FAFC',
          card: '#FFFFFF',
          border: '#E2E8F0',
          'border-strong': '#CBD5E1',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Satoshi', 'Inter', 'sans-serif'],
        mono: ['Geist Mono', 'JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        pill: '9999px',
        btn: '8px',
        input: '6px',
        card: '12px',
        modal: '16px',
      },
      boxShadow: {
        subtle: 'rgba(23,33,60,0.05) 0px 1px 2px 0px',
        ring: 'rgba(23,33,60,0.08) 0px 0px 0px 4px',
        md: 'rgba(23,33,60,0.10) 0px 10px 15px -3px, rgba(23,33,60,0.10) 0px 4px 6px -4px',
        focus: '0 0 0 3px rgba(37,99,235,0.35)',
      },
    },
  },
  plugins: [],
};
