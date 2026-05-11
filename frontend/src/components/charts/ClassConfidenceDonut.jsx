import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { VERDICT_COLORS, VERDICT_LABELS } from '../../utils/constants'

export default function ClassConfidenceDonut({ votes }) {
  if (!votes) return null

  const data = Object.entries(votes).map(([k, v]) => ({
    name: VERDICT_LABELS[k] || k,
    key: k,
    value: Math.round(v * 100),
  })).filter(d => d.value > 0)

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={80}
          dataKey="value"
          stroke="none"
        >
          {data.map((d, i) => (
            <Cell key={i} fill={VERDICT_COLORS[d.key] || '#84948f'} />
          ))}
        </Pie>
        <Tooltip
          formatter={(v) => [`${v}%`, 'Confidence']}
          contentStyle={{ background: '#1f1f29', border: '1px solid #3b4a46', fontSize: 11 }}
          labelStyle={{ color: '#b9cac5' }}
        />
        <Legend wrapperStyle={{ fontSize: 10, color: '#b9cac5' }} />
      </PieChart>
    </ResponsiveContainer>
  )
}
