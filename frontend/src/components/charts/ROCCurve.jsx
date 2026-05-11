import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine
} from 'recharts'
import { VERDICT_COLORS } from '../../utils/constants'

export default function ROCCurve({ data }) {
  if (!data || !data.curves) return <div className="text-on-surface-variant text-sm p-sm">No data</div>

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
        <CartesianGrid stroke="#3b4a46" strokeDasharray="3 3" />
        <XAxis
          dataKey="fpr"
          type="number"
          domain={[0, 1]}
          tickCount={6}
          tick={{ fill: '#84948f', fontSize: 10 }}
          label={{ value: 'FPR', position: 'insideBottom', fill: '#84948f', fontSize: 10, dy: 10 }}
        />
        <YAxis
          domain={[0, 1]}
          tickCount={6}
          tick={{ fill: '#84948f', fontSize: 10 }}
          label={{ value: 'TPR', angle: -90, position: 'insideLeft', fill: '#84948f', fontSize: 10, dx: -4 }}
        />
        <Tooltip
          contentStyle={{ background: '#1f1f29', border: '1px solid #3b4a46', fontSize: 11 }}
          labelStyle={{ color: '#b9cac5' }}
        />
        <ReferenceLine
          segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]}
          stroke="#3b4a46"
          strokeDasharray="6 3"
        />
        {data.curves.map((curve, i) => (
          <Line
            key={curve.class}
            data={curve.points}
            dataKey="tpr"
            dot={false}
            stroke={Object.values(VERDICT_COLORS)[i % 8]}
            strokeWidth={1.5}
            name={`${curve.class} (AUC=${curve.auc?.toFixed(2)})`}
          />
        ))}
        <Legend
          wrapperStyle={{ fontSize: 10, color: '#b9cac5' }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
