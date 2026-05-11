export const formatPercent = (v, decimals = 1) =>
  `${(+v * (v <= 1 ? 100 : 1)).toFixed(decimals)}%`

export const formatNumber = (n) =>
  new Intl.NumberFormat().format(n)

export const formatDate = (s) => {
  if (!s) return '—'
  try {
    return new Date(s).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return s
  }
}

export const truncate = (s, n = 80) =>
  s && s.length > n ? s.slice(0, n) + '…' : s

export const capitalize = (s) =>
  s ? s.charAt(0).toUpperCase() + s.slice(1) : ''

export const verdictToLabel = (v) => {
  const map = {
    'true': 'True',
    'mostly-true': 'Mostly True',
    'half-true': 'Half True',
    'barely-true': 'Barely True',
    'false': 'False',
    'pants-fire': "Pants on Fire",
    'full-flop': 'Full Flop',
    'half-flip': 'Half Flip',
  }
  return map[v] || capitalize(v)
}

export const confidenceColor = (c) => {
  if (c >= 0.8) return '#70ffe4'
  if (c >= 0.6) return '#ffb955'
  return '#ff6b6b'
}
