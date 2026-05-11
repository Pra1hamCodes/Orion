import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

export default function ClaimTrendChart({ data }) {
  if (!data || !data.length) return <div className="text-on-surface-variant text-sm p-sm">No temporal data</div>

  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
        <CartesianGrid stroke="#3b4a46" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="period" tick={{ fill: '#84948f', fontSize: 10 }} />
        <YAxis tick={{ fill: '#84948f', fontSize: 10 }} />
        <Tooltip
          contentStyle={{ background: '#1f1f29', border: '1px solid #3b4a46', fontSize: 11 }}
          labelStyle={{ color: '#b9cac5' }}
        />
        <Legend wrapperStyle={{ fontSize: 10, color: '#b9cac5' }} />
        <Line type="monotone" dataKey="count" stroke="#00dfc3" strokeWidth={2} dot={false} name="Claims" />
      </LineChart>
    </ResponsiveContainer>
  )
}
