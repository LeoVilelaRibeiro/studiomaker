import type { Config } from 'tailwindcss'

/**
 * Tailwind CSS v4 configuration — StudioMaker design tokens
 *
 * Color token map from src/lib/tokens.ts:
 *   bg-bg-primary     → #0E0E12   (main background)
 *   bg-bg-surface     → #16161C   (card / panel surface)
 *   bg-bg-elevated    → #1E1E28   (elevated surface, inputs)
 *   bg-bg-overlay     → #25252F   (overlays, dropdowns)
 *   text-text-primary → #F1F0F5
 *   text-text-secondary → #9896A8
 *   text-text-muted   → #5E5C6E
 *   bg-accent-primary → #7C5CFC   (violet brand)
 *   bg-accent-hover   → #6B4EE0
 *   text-accent-danger → #EF4444
 *   text-accent-success → #34D399
 *   text-accent-warning → #F59E0B
 *   border-border-default → rgba(255,255,255,0.07)
 *   border-border-strong  → rgba(255,255,255,0.14)
 */
const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Background tokens
        bg: {
          primary:  '#0E0E12',
          surface:  '#16161C',
          elevated: '#1E1E28',
          overlay:  '#25252F',
        },
        // Accent tokens
        accent: {
          primary:   '#7C5CFC',
          hover:     '#6B4EE0',
          secondary: '#00D4AA',
          warning:   '#F59E0B',
          danger:    '#EF4444',
          success:   '#34D399',
        },
        // Text tokens
        text: {
          primary:   '#F1F0F5',
          secondary: '#9896A8',
          muted:     '#5E5C6E',
        },
        // Border tokens
        border: {
          default: 'rgba(255,255,255,0.07)',
          strong:  'rgba(255,255,255,0.14)',
          subtle:  'rgba(255,255,255,0.04)',
        },
      },
      fontFamily: {
        sans: ["'Inter'", 'system-ui', 'sans-serif'],
        mono: ["'JetBrains Mono'", 'monospace'],
      },
      borderRadius: {
        sm:  '6px',
        md:  '10px',
        lg:  '16px',
      },
    },
  },
  plugins: [],
}

export default config
