import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ReferenceLine, ResponsiveContainer
} from 'recharts'

const DATA = [
  {
    model: 'M1', fullName: 'M1 DistilBERT',
    Accuracy: 87.2, 'F1-Weighted': 87.0, 'F1-Macro': 87.2, Precision: 87.3, Recall: 87.2,
  },
  {
    model: 'M2', fullName: 'M2 RoBERTa',
    Accuracy: 74.4, 'F1-Weighted': 73.3, 'F1-Macro': 32.3, Precision: 74.5, Recall: 74.4,
  },
  {
    model: 'M3', fullName: 'M3 DeBERTa',
    Accuracy: 59.2, 'F1-Weighted': 52.5, 'F1-Macro': 15.0, Precision: 15.0, Recall: 17.5,
  },
  {
    model: 'M4', fullName: 'M4 Ensemble',
    Accuracy: 95.6, 'F1-Weighted': 95.6, 'F1-Macro': 96.0, Precision: 95.9, Recall: 95.6,
  },
]

const METRICS = [
  { key: 'Accuracy',    color: '#70ffe4' },
  { key: 'F1-Weighted', color: '#ff6b6b' },
  { key: 'F1-Macro',    color: '#4ade80' },
  { key: 'Precision',   color: '#ffb955' },
  { key: 'Recall',      color: '#a855f7' },
]

export default function MetricsGroupedBar() {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={DATA} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
        <CartesianGrid stroke="#3b4a46" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="model" tick={{ fill: '#b9cac5', fontSize: 11 }} />
        <YAxis domain={[0, 100]} tickFormatter={v => `${v}%`} tick={{ fill: '#84948f', fontSize: 10 }} />
        <Tooltip
          formatter={(v, name) => [`${v.toFixed(1)}%`, name]}
          contentStyle={{ background: '#1f1f29', border: '1px solid #3b4a46', fontSize: 11 }}
          labelStyle={{ color: '#b9cac5' }}
        />
        <ReferenceLine y={90} stroke="#ff6b6b" strokeDasharray="5 3"
          label={{ value: '90% Target', fill: '#ff6b6b', fontSize: 9 }} />
        <Legend wrapperStyle={{ fontSize: 10, color: '#b9cac5' }} />
        {METRICS.map(m => (
          <Bar key={m.key} dataKey={m.key} fill={m.color} maxBarSize={16} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}
