export const colors = {
  bg: {
    primary:  '#0E0E12',
    surface:  '#16161C',
    elevated: '#1E1E28',
    overlay:  '#25252F',
  },
  accent: {
    primary:   '#7C5CFC',
    hover:     '#6B4EE0',
    secondary: '#00D4AA',
    warning:   '#F59E0B',
    danger:    '#EF4444',
    success:   '#34D399',
  },
  text: {
    primary:   '#F1F0F5',
    secondary: '#9896A8',
    muted:     '#5E5C6E',
  },
  border: {
    default: 'rgba(255,255,255,0.07)',
    strong:  'rgba(255,255,255,0.14)',
    subtle:  'rgba(255,255,255,0.04)',
  },
} as const

export const typography = {
  fontSans: "'Inter', system-ui, sans-serif",
  fontMono: "'JetBrains Mono', monospace",
  scale: {
    display:  48,
    h1:       36,
    h2:       28,
    h3:       22,
    subtitle: 18,
    body:     15,
    label:    13,
    micro:    11,
  },
} as const

export const spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
} as const

export const radii = {
  sm: 6,   // controls, buttons, inputs
  md: 10,  // cards
  lg: 16,  // modals, large panels
} as const

export const layout = {
  sidebarWidth:  240,
  topbarHeight:  60,
  contentMaxWidth: 1280,
} as const

export const transition = '150ms ease'

// Status badge config — maps status keys to visual tokens
export const statusConfig = {
  draft:       { label: 'Rascunho',      bg: 'rgba(94,92,110,0.16)',    border: '#5E5C6E', text: '#b6b4c4' },
  in_progress: { label: 'Em andamento',  bg: 'rgba(124,92,252,0.15)',   border: '#7C5CFC', text: '#b9a6ff' },
  in_review:   { label: 'Em revisão',    bg: 'rgba(245,158,11,0.15)',   border: '#F59E0B', text: '#fbbf24' },
  approved:    { label: 'Aprovado',      bg: 'rgba(0,212,170,0.13)',    border: '#00D4AA', text: '#5fe6cb' },
  delivered:   { label: 'Entregue',      bg: 'rgba(52,211,153,0.15)',   border: '#34D399', text: '#6ee7b7' },
  late:        { label: 'Atrasado',      bg: 'rgba(239,68,68,0.14)',    border: '#EF4444', text: '#f87171' },
  blocked:     { label: 'Bloqueado',     bg: 'rgba(239,68,68,0.10)',    border: '#EF4444', text: '#f87171' },
} as const

export type StatusKey = keyof typeof statusConfig

// Platform chip config
export const platformConfig = {
  instagram: { symbol: '◙', color: '#00D4AA', label: 'Instagram' },
  tiktok:    { symbol: '♪', color: '#7C5CFC', label: 'TikTok' },
  linkedin:  { symbol: 'in', color: '#F59E0B', label: 'LinkedIn' },
  youtube:   { symbol: '▶', color: '#EF4444', label: 'YouTube' },
} as const

export type PlatformKey = keyof typeof platformConfig
