import { VERDICT_COLORS, VERDICT_LABELS } from '../../utils/constants'

export default function VerdictHeatmap({ data }) {
  if (!data) return <div className="text-on-surface-variant text-sm p-sm">No data</div>

  const verdicts = Object.keys(data)
  const periods = [...new Set(Object.values(data).flatMap(v => Object.keys(v)))].sort()
  const maxVal = Math.max(...verdicts.flatMap(v => periods.map(p => data[v][p] || 0)))

  return (
    <div className="overflow-x-auto">
      <div className="inline-block text-xs min-w-full">
        <div className="flex items-end mb-1">
          <div className="w-24" />
          {periods.map(p => (
            <div key={p} className="w-12 text-center text-on-surface-variant" style={{ fontSize: 9 }}>
              {p.slice(0, 7)}
            </div>
          ))}
        </div>
        {verdicts.map(v => (
          <div key={v} className="flex items-center mb-px">
            <div className="w-24 text-on-surface-variant pr-2 text-right flex-shrink-0" style={{ fontSize: 9 }}>
              {VERDICT_LABELS[v] || v}
            </div>
            {periods.map(p => {
              const val = data[v][p] || 0
              const intensity = maxVal > 0 ? val / maxVal : 0
              const color = VERDICT_COLORS[v] || '#84948f'
              const r = parseInt(color.slice(1, 3), 16)
              const g = parseInt(color.slice(3, 5), 16)
              const b = parseInt(color.slice(5, 7), 16)
              return (
                <div
                  key={p}
                  className="w-12 h-6 flex items-center justify-center border border-surface-container"
                  style={{
                    backgroundColor: `rgba(${r},${g},${b},${intensity * 0.8})`,
                    color: intensity > 0.6 ? '#12121c' : '#e3e1ef',
                    fontSize: 9,
                  }}
                  title={`${VERDICT_LABELS[v] || v} in ${p}: ${val}`}
                >
                  {val || ''}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
