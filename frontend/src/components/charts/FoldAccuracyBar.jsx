import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer, Cell
} from 'recharts'

export default function FoldAccuracyBar({ data, modelName }) {
  if (!data) return <div className="text-on-surface-variant text-sm p-sm">No data</div>

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
        <CartesianGrid stroke="#3b4a46" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="fold"
          tick={{ fill: '#84948f', fontSize: 10 }}
        />
        <YAxis
          domain={[0.5, 1]}
          tickFormatter={v => `${(v * 100).toFixed(0)}%`}
          tick={{ fill: '#84948f', fontSize: 10 }}
        />
        <Tooltip
          formatter={(v) => [`${(v * 100).toFixed(2)}%`, 'Accuracy']}
          contentStyle={{ background: '#1f1f29', border: '1px solid #3b4a46', fontSize: 11 }}
          labelStyle={{ color: '#b9cac5' }}
        />
        <ReferenceLine
          y={data.reduce((s, d) => s + d.accuracy, 0) / data.length}
          stroke="#ffb955"
          strokeDasharray="4 2"
          label={{ value: 'Mean', fill: '#ffb955', fontSize: 10 }}
        />
        <Bar dataKey="accuracy" maxBarSize={48} radius={0}>
          {data.map((_, i) => (
            <Cell key={i} fill={i % 2 === 0 ? '#00dfc3' : '#70ffe4'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
