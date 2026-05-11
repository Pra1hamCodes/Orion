import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { pageVariants, fadeUp, cardStagger, cardItem } from '../utils/animations'
import { usePrediction } from '../hooks/usePrediction'
import TealButton from '../components/ui/TealButton'
import VerificationChip from '../components/ui/VerificationChip'
import ConfidenceBar from '../components/ui/ConfidenceBar'
import TerminalFeed from '../components/ui/TerminalFeed'
import ClassConfidenceDonut from '../components/charts/ClassConfidenceDonut'
import { MODEL_NAMES, VERDICT_COLORS } from '../utils/constants'

const EXAMPLES = [
  'The unemployment rate is at a historic 50-year low.',
  'Immigrants commit crimes at higher rates than citizens.',
  'The United States spends more on defense than the next 10 countries combined.',
]

export default function Verify() {
  const [claim, setClaim] = useState('')
  const [model, setModel] = useState('m4')
  const [logs, setLogs] = useState([])
  const { result, loading, error, run, reset } = usePrediction()

  const addLog = (text, type = 'info') => setLogs(l => [...l, { text, type }])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!claim.trim()) return
    reset()
    setLogs([])
    addLog(`Submitting claim to ${MODEL_NAMES[model]}...`)
    try {
      const r = await run(claim.trim(), model)
      addLog(`Verdict: ${r.verdict}`, 'success')
      addLog(`Confidence: ${(r.confidence * 100).toFixed(1)}%`, 'success')
      addLog(`Processing: ${r.processing_time_ms?.toFixed(0)}ms`)
    } catch {
      addLog('Error: prediction failed', 'error')
    }
  }

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <div className="max-w-7xl mx-auto px-gutter pt-28 pb-xl">
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="mb-8">
          <span className="text-xs text-primary uppercase tracking-widest">Verification terminal</span>
          <h1 className="font-grotesk font-bold text-3xl text-on-surface mt-1">Verify a claim</h1>
          <p className="text-on-surface-variant mt-2 text-sm">
            Enter any political statement. ORION will classify it across 8 verdict categories.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-md">
          <div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-xs text-on-surface-variant uppercase tracking-widest block mb-2">
                  Claim text
                </label>
                <textarea
                  value={claim}
                  onChange={e => setClaim(e.target.value)}
                  placeholder="Enter the claim to verify..."
                  rows={5}
                  className="w-full bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant text-sm px-sm py-sm resize-none focus:outline-none focus:border-primary transition-colors"
                />
                <div className="flex flex-wrap gap-2 mt-2">
                  {EXAMPLES.map((ex, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => { setClaim(ex); reset() }}
                      className="text-xs text-on-surface-variant border border-outline-variant px-2 py-1 hover:text-primary hover:border-primary transition-colors"
                    >
                      Example {i + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-on-surface-variant uppercase tracking-widest block mb-2">
                  Model
                </label>
                <div className="flex gap-2 flex-wrap">
                  {Object.entries(MODEL_NAMES).map(([key, name]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setModel(key)}
                      className={`text-xs px-3 py-1.5 border transition-colors font-grotesk ${
                        model === key
                          ? 'border-primary text-primary bg-primary/10'
                          : 'border-outline-variant text-on-surface-variant hover:border-outline'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>

              <TealButton type="submit" disabled={loading || !claim.trim()}>
                {loading ? 'Analyzing...' : 'Verify claim →'}
              </TealButton>
            </form>

            <div className="mt-4">
              <TerminalFeed lines={logs} />
            </div>
          </div>

          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="flex flex-col gap-4"
              >
                <div className="bg-surface-container border border-outline-variant p-md">
                  <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-3">Verdict</div>
                  <VerificationChip verdict={result.verdict} size="lg" />

                  <div className="mt-4">
                    <ConfidenceBar
                      value={result.confidence}
                      label="Overall confidence"
                      color={VERDICT_COLORS[result.verdict] || '#70ffe4'}
                    />
                  </div>

                  {result.claim && (
                    <p className="text-xs text-on-surface-variant mt-4 border-l-2 border-outline pl-3 italic leading-relaxed">
                      "{result.claim}"
                    </p>
                  )}
                </div>

                {result.model_votes?.length > 0 && (
                  <div className="bg-surface-container border border-outline-variant p-md">
                    <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-3">Model votes</div>
                    <div className="flex flex-col gap-3">
                      {result.model_votes.map((v) => (
                        <div key={v.model} className="flex items-center justify-between">
                          <div className="text-xs text-on-surface-variant">{v.model}</div>
                          <div className="flex items-center gap-2">
                            <VerificationChip verdict={v.verdict} size="sm" />
                            <span className="text-xs text-on-surface-variant">{(v.confidence * 100).toFixed(0)}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {result.class_probabilities && (
                  <div className="bg-surface-container border border-outline-variant p-md">
                    <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-3">Class probabilities</div>
                    <div className="flex flex-col gap-2">
                      {Object.entries(result.class_probabilities)
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 5)
                        .map(([cls, prob]) => (
                          <ConfidenceBar
                            key={cls}
                            value={prob}
                            label={cls}
                            color={VERDICT_COLORS[cls] || '#84948f'}
                          />
                        ))
                      }
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-center bg-surface-container border border-outline-variant border-dashed"
                style={{ minHeight: 320 }}
              >
                <div className="text-center">
                  <div className="font-grotesk text-4xl text-outline mb-3">⬡</div>
                  <div className="text-xs text-on-surface-variant uppercase tracking-widest">
                    Awaiting claim
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {error && (
          <div className="mt-4 border border-error bg-error/10 text-error text-sm px-sm py-3">
            {error}
          </div>
        )}
      </div>
    </motion.div>
  )
}
