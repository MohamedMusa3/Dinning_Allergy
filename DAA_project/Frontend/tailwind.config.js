/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          green: '#556B2F',
          'green-dark': '#3f5024',
          'green-light': '#6d8244',
          orange: '#FF8C00',
          'orange-dark': '#e67e00',
          gold: '#FFD700',
          'gold-dark': '#e6c200',
          beige: '#FFE4C4',
          bisque: '#FFE4C4',
          white: '#FFFFFF',
        },
        accent: {
          sage: '#8a9a6b',
          'sage-light': '#c8d4a8',
          cream: '#FFF9F0',
          gray: '#e8dcc8',
          'gray-dark': '#5c5348',
        },
        risk: {
          low: '#556B2F',
          medium: '#FF8C00',
          high: '#C62828',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 24px rgba(85, 107, 47, 0.1)',
        card: '0 8px 32px rgba(85, 107, 47, 0.08)',
        lift: '0 12px 40px rgba(255, 140, 0, 0.18)',
        glass: '0 8px 32px rgba(85, 107, 47, 0.1)',
        gold: '0 4px 20px rgba(255, 215, 0, 0.35)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      backgroundImage: {
        'hero-gradient':
          'linear-gradient(135deg, #556B2F 0%, #4a5f29 35%, #FF8C00 70%, #FFD700 100%)',
        'cta-gradient':
          'linear-gradient(120deg, #556B2F 0%, #6d8244 30%, #FF8C00 65%, #FFD700 100%)',
        'glass-gradient':
          'linear-gradient(135deg, rgba(255,255,255,0.5) 0%, rgba(255,228,196,0.25) 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.5s ease-out forwards',
        shimmer: 'shimmer 1.5s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
