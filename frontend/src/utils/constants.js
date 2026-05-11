export const VERDICT_COLORS = {
  'true': '#70ffe4',
  'mostly-true': '#00dfc3',
  'half-true': '#ffb955',
  'barely-true': '#dc9100',
  'false': '#ff6b6b',
  'pants-fire': '#ff3b3b',
  'full-flop': '#ffe5bc',
  'half-flip': '#ffc24b',
}

export const VERDICT_LABELS = {
  'true': 'True',
  'mostly-true': 'Mostly True',
  'half-true': 'Half True',
  'barely-true': 'Barely True',
  'false': 'False',
  'pants-fire': "Pants on Fire",
  'full-flop': 'Full Flop',
  'half-flip': 'Half Flip',
}

export const VERDICT_ORDER = [
  'true', 'mostly-true', 'half-true', 'barely-true',
  'false', 'pants-fire', 'full-flop', 'half-flip'
]

export const MODEL_NAMES = {
  m1: 'M1 DistilBERT',
  m2: 'M2 RoBERTa',
  m3: 'M3 DeBERTa-v3',
  m4: 'M4 Ensemble',
}

export const MODEL_ACCURACY = {
  m1: 86.2,
  m2: 74.4,
  m3: 59.2,
  m4: 95.6,
}

export const COLORS = {
  primary: '#70ffe4',
  primaryDim: '#00dfc3',
  secondary: '#ffb955',
  tertiary: '#ffe5bc',
  error: '#ffb4ab',
  surface: '#12121c',
  surfaceHigh: '#292934',
  surfaceHighest: '#34343f',
  outline: '#84948f',
  onSurface: '#e3e1ef',
  onSurfaceVariant: '#b9cac5',
}

export const NAV_LINKS = [
  { label: 'Verify', path: '/verify' },
  { label: 'Approach', path: '/approach' },
  { label: 'Models', path: '/models' },
  { label: 'Dataset', path: '/dataset' },
  { label: 'Analytics', path: '/analytics' },
  { label: 'Dashboard', path: '/dashboard' },
]
