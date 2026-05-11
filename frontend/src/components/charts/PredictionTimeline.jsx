import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'

export default function PredictionTimeline({ data }) {
  if (!data || !data.length) return (
    <div className="text-on-surface-variant text-sm p-sm">No prediction history yet.</div>
  )

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
        <defs>
          <linearGradient id="grad_pred" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#00dfc3" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#00dfc3" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#3b4a46" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: '#84948f', fontSize: 10 }} />
        <YAxis tick={{ fill: '#84948f', fontSize: 10 }} />
        <Tooltip
          contentStyle={{ background: '#1f1f29', border: '1px solid #3b4a46', fontSize: 11 }}
          labelStyle={{ color: '#b9cac5' }}
        />
        <Area
          type="monotone"
          dataKey="count"
          stroke="#00dfc3"
          strokeWidth={1.5}
          fill="url(#grad_pred)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
