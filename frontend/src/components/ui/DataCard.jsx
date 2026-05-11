import { motion } from 'framer-motion'

export default function DataCard({ label, value, unit, delta, accent = false, className = '' }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`bg-surface-container border border-outline-variant p-sm clip-card flex flex-col gap-1 ${className}`}
    >
      <span className="text-xs text-on-surface-variant uppercase tracking-widest font-medium">{label}</span>
      <div className="flex items-end gap-1 mt-1">
        <span
          className={`font-grotesk font-bold text-2xl leading-none ${accent ? 'text-primary' : 'text-on-surface'}`}
        >
          {value}
        </span>
        {unit && (
          <span className="text-sm text-on-surface-variant mb-0.5">{unit}</span>
        )}
      </div>
      {delta !== undefined && (
        <span className={`text-xs font-medium ${delta >= 0 ? 'text-primary' : 'text-error'}`}>
          {delta >= 0 ? '+' : ''}{delta}
        </span>
      )}
    </motion.div>
  )
}
