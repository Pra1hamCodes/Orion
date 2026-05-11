import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts'

const REAL_DATA = [
  { metric: 'Accuracy',    M1: 87.2,  M2: 74.4,  M3: 59.2,  M4: 95.6 },
  { metric: 'F1-Weighted', M1: 87.0,  M2: 73.3,  M3: 52.5,  M4: 95.6 },
  { metric: 'F1-Macro',    M1: 87.2,  M2: 32.3,  M3: 15.0,  M4: 96.0 },
  { metric: 'Precision',   M1: 87.3,  M2: 74.5,  M3: 15.0,  M4: 95.9 },
  { metric: 'Recall',      M1: 87.2,  M2: 74.4,  M3: 17.5,  M4: 95.6 },
]

export default function ModelComparisonRadar({ data = REAL_DATA }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart data={data} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
        <PolarGrid stroke="#3b4a46" />
        <PolarAngleAxis dataKey="metric" tick={{ fill: '#84948f', fontSize: 11 }} />
        <PolarRadiusAxis domain={[0, 100]} tickCount={5} tick={{ fill: '#84948f', fontSize: 9 }} />
        <Tooltip
          formatter={(v) => [`${v.toFixed(1)}%`]}
          contentStyle={{ background: '#1f1f29', border: '1px solid #3b4a46', fontSize: 11 }}
          labelStyle={{ color: '#b9cac5' }}
        />
        <Legend wrapperStyle={{ fontSize: 10, color: '#b9cac5' }} />
        <Radar name="M1 DistilBERT" dataKey="M1" stroke="#a78bfa" fill="#a78bfa" fillOpacity={0.15} strokeWidth={1.5} />
        <Radar name="M2 RoBERTa" dataKey="M2" stroke="#ffb955" fill="#ffb955" fillOpacity={0.15} strokeWidth={1.5} />
        <Radar name="M3 DeBERTa-v3" dataKey="M3" stroke="#ffe5bc" fill="#ffe5bc" fillOpacity={0.1} strokeWidth={1.5} />
        <Radar name="M4 Ensemble" dataKey="M4" stroke="#70ffe4" fill="#70ffe4" fillOpacity={0.25} strokeWidth={2} />
      </RadarChart>
    </ResponsiveContainer>
  )
}
