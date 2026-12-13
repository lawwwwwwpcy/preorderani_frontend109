import type { Config } from 'tailwindcss'

// Design tokens copied 1:1 from the original preorder.css (:root).
export default <Partial<Config>>{
  // Original stylesheet owns the base reset; keep it pixel-identical.
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        green: {
          DEFAULT: '#2d6a4f',
          dark: '#1b4332',
          deep: '#123528',
          light: '#d8f3dc',
          pale: '#edf7ef',
        },
        cream: { DEFAULT: '#faf8f0', dark: '#f3efe2' },
        ink: '#26332b',
        muted: '#6b756d',
        line: '#e3e7e3',
        warning: { DEFAULT: '#e9a23b', pale: '#fff4dc' },
        error: { DEFAULT: '#d9534f', pale: '#fdebea' },
        blue: { DEFAULT: '#4777a8', pale: '#e9f1fb' },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'sans-serif'],
        display: ['Fraunces', 'serif'],
      },
      boxShadow: {
        card: '0 12px 40px rgba(27, 67, 50, .08)',
        soft: '0 4px 16px rgba(27, 67, 50, .07)',
      },
    },
  },
}
