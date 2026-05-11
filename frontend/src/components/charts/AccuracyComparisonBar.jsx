import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer, Cell, LabelList
} from 'recharts'

const DATA = [
  { model: 'M1 DistilBERT', accuracy: 0.872 },
  { model: 'M2 RoBERTa-base', accuracy: 0.744 },
  { model: 'M3 DeBERTa-v3', accuracy: 0.592 },
  { model: 'M4 Ensemble', accuracy: 0.956 },
]

export default function AccuracyComparisonBar() {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart layout="vertical" data={DATA} margin={{ top: 8, right: 60, bottom: 8, left: 10 }}>
        <CartesianGrid stroke="#3b4a46" strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" domain={[0, 1]} tickFormatter={v => `${(v*100).toFixed(0)}%`}
          tick={{ fill: '#84948f', fontSize: 10 }} />
        <YAxis type="category" dataKey="model" width={120} tick={{ fill: '#b9cac5', fontSize: 10 }} />
        <Tooltip
          formatter={(v) => [`${(v*100).toFixed(1)}%`, 'Accuracy']}
          contentStyle={{ background: '#1f1f29', border: '1px solid #3b4a46', fontSize: 11 }}
        />
        <ReferenceLine x={0.9} stroke="#ff6b6b" strokeDasharray="5 3"
          label={{ value: '90% Target', fill: '#ff6b6b', fontSize: 9, position: 'top' }} />
        <Bar dataKey="accuracy" radius={0} maxBarSize={28}>
          <LabelList dataKey="accuracy" position="right" formatter={v => `${(v*100).toFixed(1)}%`}
            style={{ fill: '#e3e1ef', fontSize: 10 }} />
          {DATA.map((d, i) => (
            <Cell key={i} fill={['#a78bfa', '#ffb955', '#ffe5bc', '#00dfc3'][i]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
