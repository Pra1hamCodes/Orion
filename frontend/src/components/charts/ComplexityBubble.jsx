import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer, Cell, ZAxis, LabelList
} from 'recharts'

const DATA = [
  { x: 2,  y: 0.872, z: 870,  name: 'M1 DistilBERT', color: '#a78bfa' },
  { x: 5,  y: 0.744, z: 730,  name: 'M2 RoBERTa',    color: '#ffb955' },
  { x: 8,  y: 0.592, z: 525,  name: 'M3 DeBERTa',    color: '#ff6b6b' },
  { x: 8,  y: 0.956, z: 956,  name: 'M4 Ensemble',   color: '#00dfc3' },
]

const CustomLabel = ({ cx, cy, name }) => (
  <text x={cx + 12} y={cy} fill="#e3e1ef" fontSize={10} dominantBaseline="middle">{name}</text>
)

export default function ComplexityBubble() {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <ScatterChart margin={{ top: 16, right: 80, bottom: 24, left: 0 }}>
        <CartesianGrid stroke="#3b4a46" strokeDasharray="3 3" />
        <XAxis
          type="number" dataKey="x" name="Classes"
          domain={[1, 9]} tickCount={9}
          label={{ value: 'Model Complexity (Num Classes)', position: 'insideBottom', dy: 16, fill: '#84948f', fontSize: 10 }}
          tick={{ fill: '#84948f', fontSize: 10 }}
        />
        <YAxis
          type="number" dataKey="y" name="Accuracy"
          domain={[0.5, 1.0]} tickFormatter={v => `${(v*100).toFixed(0)}%`}
          label={{ value: 'Accuracy', angle: -90, position: 'insideLeft', fill: '#84948f', fontSize: 10, dx: -4 }}
          tick={{ fill: '#84948f', fontSize: 10 }}
        />
        <ZAxis type="number" dataKey="z" range={[800, 3000]} />
        <Tooltip
          cursor={{ strokeDasharray: '3 3' }}
          formatter={(v, name) => [name === 'Accuracy' ? `${(v*100).toFixed(1)}%` : v, name]}
          contentStyle={{ background: '#1f1f29', border: '1px solid #3b4a46', fontSize: 11 }}
        />
        <ReferenceLine y={0.9} stroke="#ff6b6b" strokeDasharray="5 3"
          label={{ value: '90% Target', fill: '#ff6b6b', fontSize: 9 }} />
        <Scatter data={DATA} shape={(props) => {
          const { cx, cy, fill, payload } = props
          const r = Math.sqrt(payload.z / Math.PI) * 0.5
          return (
            <g>
              <circle cx={cx} cy={cy} r={Math.min(r, 36)} fill={fill} fillOpacity={0.85} />
              <text x={cx + Math.min(r, 36) + 4} y={cy} fill="#e3e1ef" fontSize={10} dominantBaseline="middle">
                {payload.name}
              </text>
            </g>
          )
        }}>
          {DATA.map((d, i) => <Cell key={i} fill={d.color} />)}
        </Scatter>
      </ScatterChart>
    </ResponsiveContainer>
  )
}
