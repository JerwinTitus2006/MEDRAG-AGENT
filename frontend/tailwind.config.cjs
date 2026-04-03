module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        glow: '0 0 40px rgba(56, 189, 248, 0.18)',
      },
      backgroundImage: {
        'radial-glow': 'radial-gradient(circle at top, rgba(59,130,246,0.18), transparent 48%), radial-gradient(circle at right, rgba(16,185,129,0.14), transparent 40%)',
      },
      keyframes: {
        heartbeat: {
          '0%, 100%': { transform: 'scale(1)' },
          '10%': { transform: 'scale(1.06)' },
          '20%': { transform: 'scale(1)' },
          '30%': { transform: 'scale(1.06)' },
          '40%': { transform: 'scale(1)' },
        },
      },
      animation: {
        heartbeat: 'heartbeat 1.9s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
