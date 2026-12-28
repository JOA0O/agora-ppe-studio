/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Agora Primary Semantic Tokens
        paper: 'rgb(var(--c-bg) / <alpha-value>)',
        parchment: 'rgb(var(--c-parchment) / <alpha-value>)',
        sheet: 'rgb(var(--c-panel) / <alpha-value>)',
        linen: 'rgb(var(--c-elevated) / <alpha-value>)',
        ink: 'rgb(var(--c-text) / <alpha-value>)',
        softInk: 'rgb(var(--c-soft) / <alpha-value>)',
        graphite: 'rgb(var(--c-muted) / <alpha-value>)',
        academy: 'rgb(var(--c-accent) / <alpha-value>)',
        onAcademy: 'rgb(var(--c-on-accent) / <alpha-value>)',
        terracotta: 'rgb(var(--c-crimson) / <alpha-value>)',
        sage: 'rgb(var(--c-green) / <alpha-value>)',
        ochre: 'rgb(var(--c-gold) / <alpha-value>)',
        starlight: 'rgb(var(--c-indigo) / <alpha-value>)',
        amethyst: 'rgb(var(--c-purple) / <alpha-value>)',
        hairline: 'var(--c-hairline)',
        hairlineStrong: 'var(--c-hairline-strong)',

        // Compatibility Aliases for Spatial Canvas Components
        obsidian: 'rgb(var(--c-bg) / <alpha-value>)',
        slatePanel: 'rgb(var(--c-panel) / <alpha-value>)',
        charcoalGlass: 'rgb(var(--c-parchment) / <alpha-value>)',
        graphiteHover: 'rgb(var(--c-elevated) / <alpha-value>)',
        alabaster: 'rgb(var(--c-text) / <alpha-value>)',
        silverMuted: 'rgb(var(--c-muted) / <alpha-value>)',
        verdigris: 'rgb(var(--c-accent) / <alpha-value>)',
        antiqueGold: 'rgb(var(--c-gold) / <alpha-value>)',
        cinnabar: 'rgb(var(--c-crimson) / <alpha-value>)',
      },
      fontFamily: {
        serif: ['Newsreader', 'Noto Serif SC', 'Songti SC', 'STSong', 'Georgia', 'serif'],
        sans: ['DM Sans', 'Microsoft YaHei', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      borderRadius: {
        panel: '14px',
        card: '12px',
        control: '8px',
      },
      boxShadow: {
        observatory: 'var(--shadow-observatory)',
        composer: 'var(--shadow-composer)',
        tealGlow: 'var(--shadow-subtle)',
        goldGlow: 'var(--shadow-subtle)',
        crimsonGlow: 'var(--shadow-subtle)',
      },
    },
  },
  plugins: [],
};
