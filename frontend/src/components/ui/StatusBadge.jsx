export default function StatusBadge({ status, label }) {
  const styles = {
    live: { color: '#70ffe4', bg: '#70ffe418', dot: '#70ffe4' },
    fallback: { color: '#ffb955', bg: '#ffb95518', dot: '#ffb955' },
    error: { color: '#ffb4ab', bg: '#ffb4ab18', dot: '#ffb4ab' },
    loading: { color: '#b9cac5', bg: '#b9cac518', dot: '#b9cac5' },
  }
  const s = styles[status] || styles.loading

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium font-grotesk"
      style={{ color: s.color, backgroundColor: s.bg, border: `1px solid ${s.color}40` }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full animate-pulse"
        style={{ backgroundColor: s.dot }}
      />
      {label || status}
    </span>
  )
}
