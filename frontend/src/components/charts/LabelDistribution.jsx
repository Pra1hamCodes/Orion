import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import { VERDICT_COLORS, VERDICT_LABELS } from '../../utils/constants'

export default function LabelDistribution({ data }) {
  if (!data) return <div className="text-on-surface-variant text-sm p-sm">No data</div>

  const chartData = Object.entries(data).map(([k, v]) => ({
    verdict: VERDICT_LABELS[k] || k,
    key: k,
    count: v,
  }))

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 32, left: 0 }}>
        <CartesianGrid stroke="#3b4a46" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="verdict"
          tick={{ fill: '#84948f', fontSize: 9 }}
          angle={-30}
          textAnchor="end"
          interval={0}
        />
        <YAxis tick={{ fill: '#84948f', fontSize: 10 }} />
        <Tooltip
          contentStyle={{ background: '#1f1f29', border: '1px solid #3b4a46', fontSize: 11 }}
          labelStyle={{ color: '#b9cac5' }}
        />
        <Bar dataKey="count" maxBarSize={48} radius={0}>
          {chartData.map((d, i) => (
            <Cell key={i} fill={VERDICT_COLORS[d.key] || '#84948f'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
