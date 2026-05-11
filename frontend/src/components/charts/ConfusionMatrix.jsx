import { useMemo } from 'react'

const CLASSES = ['barely-true', 'false', 'full-flop', 'half-flip', 'half-true', 'mostly-true', 'pants-fire', 'true']
const SHORT = { 'barely-true': 'BT', 'false': 'FA', 'full-flop': 'FF', 'half-flip': 'HF', 'half-true': 'HT', 'mostly-true': 'MT', 'pants-fire': 'PF', 'true': 'TR' }

export default function ConfusionMatrix({ matrix, classes = CLASSES }) {
  const maxVal = useMemo(() => {
    if (!matrix) return 1
    return Math.max(...matrix.flat())
  }, [matrix])

  if (!matrix) return <div className="text-on-surface-variant text-sm p-sm">No data</div>

  return (
    <div className="overflow-auto">
      <div className="inline-block">
        <div className="flex items-end mb-1">
          <div className="w-8" />
          {classes.map(c => (
            <div key={c} className="w-8 text-center text-xs text-on-surface-variant" style={{ fontSize: 9 }}>
              {SHORT[c] || c.slice(0, 2).toUpperCase()}
            </div>
          ))}
        </div>
        {matrix.map((row, i) => (
          <div key={i} className="flex items-center">
            <div className="w-8 text-xs text-on-surface-variant text-right pr-1 flex-shrink-0" style={{ fontSize: 9 }}>
              {SHORT[classes[i]] || classes[i].slice(0, 2).toUpperCase()}
            </div>
            {row.map((val, j) => {
              const intensity = maxVal > 0 ? val / maxVal : 0
              const isDiag = i === j
              return (
                <div
                  key={j}
                  className="w-8 h-8 flex items-center justify-center text-xs font-mono border border-outline-variant"
                  style={{
                    backgroundColor: isDiag
                      ? `rgba(112, 255, 228, ${0.1 + intensity * 0.7})`
                      : `rgba(255, 107, 107, ${intensity * 0.6})`,
                    color: intensity > 0.5 ? '#12121c' : '#e3e1ef',
                    fontSize: 9,
                  }}
                  title={`Actual: ${classes[i]}, Predicted: ${classes[j]} → ${val}`}
                >
                  {val}
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <div className="flex gap-4 mt-3 text-xs text-on-surface-variant">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 inline-block" style={{ backgroundColor: 'rgba(112,255,228,0.5)' }} /> Correct
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 inline-block" style={{ backgroundColor: 'rgba(255,107,107,0.5)' }} /> Incorrect
        </span>
      </div>
    </div>
  )
}
