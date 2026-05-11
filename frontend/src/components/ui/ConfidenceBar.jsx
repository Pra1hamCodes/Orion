import { motion } from 'framer-motion'

export default function ConfidenceBar({ value, label, color = '#70ffe4', animate = true }) {
  const pct = Math.max(0, Math.min(1, value))

  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-on-surface-variant font-medium">{label}</span>
          <span className="text-xs font-grotesk font-semibold" style={{ color }}>
            {(pct * 100).toFixed(1)}%
          </span>
        </div>
      )}
      <div className="h-1.5 bg-surface-container-high w-full overflow-hidden">
        <motion.div
          className="h-full"
          style={{ backgroundColor: color }}
          initial={animate ? { width: 0 } : { width: `${pct * 100}%` }}
          animate={{ width: `${pct * 100}%` }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  )
}
