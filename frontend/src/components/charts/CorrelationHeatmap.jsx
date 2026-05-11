export default function CorrelationHeatmap({ data, labels }) {
  if (!data || !labels) return <div className="text-on-surface-variant text-sm p-sm">No data</div>

  return (
    <div className="overflow-auto">
      <div className="inline-block text-xs">
        <div className="flex items-end mb-1">
          <div className="w-16" />
          {labels.map(l => (
            <div key={l} className="w-10 text-center text-on-surface-variant" style={{ fontSize: 9 }}>
              {l.slice(0, 4)}
            </div>
          ))}
        </div>
        {data.map((row, i) => (
          <div key={i} className="flex items-center">
            <div className="w-16 text-on-surface-variant pr-2 text-right flex-shrink-0" style={{ fontSize: 9 }}>
              {labels[i]?.slice(0, 6)}
            </div>
            {row.map((val, j) => {
              const v = +val
              const pos = v >= 0
              const intensity = Math.abs(v)
              return (
                <div
                  key={j}
                  className="w-10 h-8 flex items-center justify-center border border-outline-variant"
                  style={{
                    backgroundColor: pos
                      ? `rgba(112,255,228,${intensity * 0.7})`
                      : `rgba(255,107,107,${intensity * 0.7})`,
                    color: intensity > 0.6 ? '#12121c' : '#e3e1ef',
                    fontSize: 9,
                  }}
                  title={`${labels[i]} × ${labels[j]}: ${v.toFixed(2)}`}
                >
                  {v.toFixed(1)}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
