import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'

export default function SourceBiasMatrix({ data }) {
  if (!data || !data.length) return <div className="text-on-surface-variant text-sm p-sm">No source data</div>

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart
        layout="vertical"
        data={data.slice(0, 12)}
        margin={{ top: 8, right: 24, bottom: 8, left: 80 }}
      >
        <CartesianGrid stroke="#3b4a46" strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" tick={{ fill: '#84948f', fontSize: 10 }} />
        <YAxis
          type="category"
          dataKey="speaker"
          tick={{ fill: '#84948f', fontSize: 10 }}
          width={80}
        />
        <Tooltip
          contentStyle={{ background: '#1f1f29', border: '1px solid #3b4a46', fontSize: 11 }}
          labelStyle={{ color: '#b9cac5' }}
        />
        <Bar dataKey="count" maxBarSize={20} radius={0}>
          {data.slice(0, 12).map((_, i) => (
            <Cell key={i} fill={i % 3 === 0 ? '#00dfc3' : i % 3 === 1 ? '#ffb955' : '#70ffe4'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
