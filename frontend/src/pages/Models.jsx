import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { pageVariants, fadeUp, cardStagger, cardItem } from '../utils/animations'
import { getOverview, getConfusion, getFolds } from '../api/metrics'
import ConfusionMatrix from '../components/charts/ConfusionMatrix'
import FoldAccuracyBar from '../components/charts/FoldAccuracyBar'
import ModelComparisonRadar from '../components/charts/ModelComparisonRadar'
import MetricsGroupedBar from '../components/charts/MetricsGroupedBar'
import AccuracyComparisonBar from '../components/charts/AccuracyComparisonBar'
import ComplexityBubble from '../components/charts/ComplexityBubble'

const METRICS_TABLE = [
  {
    id: 'm1', name: 'Model 1', full: 'Binary distilbert-base-uncased',
    accuracy: 0.8720, f1w: 0.8700, f1m: 0.8720, prec: 0.8730, rec: 0.8720, mcc: 0.7440,
    color: '#a78bfa',
  },
  {
    id: 'm2', name: 'Model 2', full: '5-Class roberta-base',
    accuracy: 0.7440, f1w: 0.7330, f1m: 0.3225, prec: 0.7445, rec: 0.7440, mcc: null,
    color: '#ffb955',
  },
  {
    id: 'm3', name: 'Model 3', full: '8-Class deberta-v3-base',
    accuracy: 0.5920, f1w: 0.5254, f1m: 0.1502, prec: 0.1499, rec: 0.1752, mcc: null,
    color: '#ffe5bc',
  },
  {
    id: 'm4', name: 'Model 4', full: 'Ensemble of All Meta-Learners Stacking',
    accuracy: 0.9560, f1w: 0.9563, f1m: 0.9600, prec: 0.9592, rec: 0.9560, mcc: 0.9188,
    color: '#70ffe4',
  },
]

const pct = (v) => v != null ? `${(v * 100).toFixed(2)}%` : 'N/A'

export default function Models() {
  const [selected, setSelected] = useState('m4')
  const [confusion, setConfusion] = useState(null)
  const [folds, setFolds] = useState(null)

  useEffect(() => {
    setConfusion(null); setFolds(null)
    getConfusion(selected).then(setConfusion).catch(() => {})
    getFolds(selected).then(setFolds).catch(() => {})
  }, [selected])

  const active = METRICS_TABLE.find(m => m.id === selected)

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <div className="max-w-7xl mx-auto px-gutter pt-28 pb-xl">

        {/* Header */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="mb-8">
          <span className="text-xs text-primary uppercase tracking-widest">Performance metrics</span>
          <h1 className="font-grotesk font-bold text-3xl text-on-surface mt-1">Model analysis</h1>
          <p className="text-on-surface-variant mt-2 text-sm max-w-xl">
            Four NLP models trained on PolitiFact data. M1 binary baseline, M2/M3 fine-tuned transformers, M4 meta-stacking ensemble exceeds the 90% accuracy target.
          </p>
        </motion.div>

        {/* Metrics table */}
        <div className="mb-8 overflow-x-auto border border-outline-variant">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-surface-container border-b border-outline-variant">
                {['Model', 'Accuracy', 'F1-Weighted', 'F1-Macro', 'Precision', 'Recall', 'MCC'].map(h => (
                  <th key={h} className="px-sm py-3 text-left text-xs text-on-surface-variant uppercase tracking-widest font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {METRICS_TABLE.map((m, i) => (
                <tr
                  key={m.id}
                  onClick={() => setSelected(m.id)}
                  className={`border-b border-outline-variant cursor-pointer transition-colors ${
                    selected === m.id ? 'bg-surface-container-high' : 'hover:bg-surface-container'
                  }`}
                >
                  <td className="px-sm py-3">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: m.color }} />
                      <div>
                        <div className="font-grotesk font-semibold text-on-surface text-xs">{m.name}</div>
                        <div className="text-xs text-on-surface-variant">{m.full}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-sm py-3 font-mono text-sm" style={{ color: m.color }}>{pct(m.accuracy)}</td>
                  <td className="px-sm py-3 font-mono text-sm text-on-surface-variant">{pct(m.f1w)}</td>
                  <td className="px-sm py-3 font-mono text-sm text-on-surface-variant">{pct(m.f1m)}</td>
                  <td className="px-sm py-3 font-mono text-sm text-on-surface-variant">{pct(m.prec)}</td>
                  <td className="px-sm py-3 font-mono text-sm text-on-surface-variant">{pct(m.rec)}</td>
                  <td className="px-sm py-3 font-mono text-sm text-on-surface-variant">{m.mcc != null ? m.mcc.toFixed(4) : 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Row 1: Performance across metrics + Accuracy comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-md mb-md">
          <div className="bg-surface-container border border-outline-variant p-md">
            <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-4">
              Performance across all metrics
            </div>
            <MetricsGroupedBar />
          </div>
          <div className="bg-surface-container border border-outline-variant p-md">
            <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-4">
              Model accuracy comparison
            </div>
            <AccuracyComparisonBar />
          </div>
        </div>

        {/* Row 2: Radar (all models) + Bubble chart */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-md mb-md">
          <div className="bg-surface-container border border-outline-variant p-md">
            <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-4">
              Best model performance profile — M4 Ensemble
            </div>
            <ModelComparisonRadar />
          </div>
          <div className="bg-surface-container border border-outline-variant p-md">
            <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-4">
              Model complexity vs performance
            </div>
            <ComplexityBubble />
          </div>
        </div>

        {/* Row 3: Confusion matrix + Fold accuracy (for selected model) */}
        <div className="flex gap-2 mb-4 flex-wrap">
          <span className="text-xs text-on-surface-variant uppercase tracking-widest self-center">
            Detailed view:
          </span>
          {METRICS_TABLE.map(m => (
            <button
              key={m.id}
              onClick={() => setSelected(m.id)}
              className={`text-xs px-3 py-1.5 border transition-colors font-grotesk ${
                selected === m.id
                  ? 'text-on-primary'
                  : 'border-outline-variant text-on-surface-variant hover:border-outline'
              }`}
              style={selected === m.id ? { borderColor: m.color, backgroundColor: m.color, color: '#12121c' } : {}}
            >
              {m.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
          <div className="bg-surface-container border border-outline-variant p-md">
            <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-4">
              Confusion matrix — {active?.name}
            </div>
            {confusion
              ? <ConfusionMatrix matrix={confusion.matrix} classes={confusion.classes} />
              : <div className="text-on-surface-variant text-xs py-8 text-center">Loading...</div>
            }
          </div>
          <div className="bg-surface-container border border-outline-variant p-md">
            <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-4">
              Cross-validation folds — {active?.name}
            </div>
            {folds
              ? <FoldAccuracyBar data={folds.folds} />
              : <div className="text-on-surface-variant text-xs py-8 text-center">Loading...</div>
            }
          </div>
        </div>

      </div>
    </motion.div>
  )
}
