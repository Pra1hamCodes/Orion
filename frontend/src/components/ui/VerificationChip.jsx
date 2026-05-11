import { VERDICT_COLORS, VERDICT_LABELS } from '../../utils/constants'

export default function VerificationChip({ verdict, size = 'md' }) {
  const color = VERDICT_COLORS[verdict] || '#84948f'
  const label = VERDICT_LABELS[verdict] || verdict

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-base',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-grotesk font-semibold uppercase tracking-wider ${sizes[size]}`}
      style={{
        color,
        border: `1px solid ${color}`,
        backgroundColor: `${color}18`,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: color }}
      />
      {label}
    </span>
  )
}
