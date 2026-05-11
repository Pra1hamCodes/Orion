import { motion } from 'framer-motion'
import { pageVariants, fadeUp, cardStagger, cardItem } from '../utils/animations'
import { useAnalytics } from '../hooks/useAnalytics'
import LabelDistribution from '../components/charts/LabelDistribution'
import ClaimTrendChart from '../components/analytics/ClaimTrendChart'
import TemporalPatterns from '../components/analytics/TemporalPatterns'
import SourceBiasMatrix from '../components/analytics/SourceBiasMatrix'
import VerdictHeatmap from '../components/analytics/VerdictHeatmap'
import MetricsGroupedBar from '../components/charts/MetricsGroupedBar'
import AccuracyComparisonBar from '../components/charts/AccuracyComparisonBar'
import ModelComparisonRadar from '../components/charts/ModelComparisonRadar'
import ComplexityBubble from '../components/charts/ComplexityBubble'

function Section({ title, children }) {
  return (
    <div className="bg-surface-container border border-outline-variant p-md">
      <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-4">{title}</div>
      {children}
    </div>
  )
}

export default function Analytics() {
  const { data, loading, error } = useAnalytics()

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <div className="max-w-7xl mx-auto px-gutter pt-28 pb-xl">
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="mb-8">
          <span className="text-xs text-primary uppercase tracking-widest">Data intelligence</span>
          <h1 className="font-grotesk font-bold text-3xl text-on-surface mt-1">Dataset analytics</h1>
          <p className="text-on-surface-variant mt-2 text-sm">
            Pre-computed statistics and patterns from the PolitiFact training corpus.
          </p>
        </motion.div>

        {loading && (
          <div className="text-on-surface-variant text-sm py-12 text-center">Loading analytics...</div>
        )}
        {error && (
          <div className="border border-error text-error text-sm px-sm py-3">{error}</div>
        )}

        {data && (
          <motion.div
            variants={cardStagger}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 gap-md"
          >
            {data.label_distribution && (
              <motion.div variants={cardItem}>
                <Section title="Label distribution">
                  <LabelDistribution data={data.label_distribution} />
                </Section>
              </motion.div>
            )}

            {data.temporal && (
              <motion.div variants={cardItem}>
                <Section title="Claims over time">
                  <TemporalPatterns data={data.temporal} />
                </Section>
              </motion.div>
            )}

            {data.source_analysis && (
              <motion.div variants={cardItem} className="md:col-span-2">
                <Section title="Top speakers">
                  <SourceBiasMatrix data={data.source_analysis} />
                </Section>
              </motion.div>
            )}

            {data.overview && (
              <motion.div variants={cardItem} className="md:col-span-2">
                <Section title="Overview">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: 'Total claims', value: data.overview.total_claims },
                      { label: 'Unique speakers', value: data.overview.unique_speakers },
                      { label: 'Avg claim length', value: `${data.overview.avg_claim_length?.toFixed(0)} chars` },
                      { label: 'Date range', value: data.overview.date_range || '—' },
                    ].map(({ label, value }) => (
                      <div key={label}>
                        <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-1">{label}</div>
                        <div className="font-grotesk font-semibold text-on-surface text-lg">{value}</div>
                      </div>
                    ))}
                  </div>
                </Section>
              </motion.div>
            )}

            {data.keywords && (
              <motion.div variants={cardItem} className="md:col-span-2">
                <Section title="Top TF-IDF keywords">
                  <div className="flex flex-wrap gap-2">
                    {data.keywords.slice(0, 30).map(({ word, score }) => (
                      <span
                        key={word}
                        className="text-xs border border-outline-variant text-on-surface-variant px-2 py-1"
                        style={{ opacity: 0.4 + score * 0.6 }}
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                </Section>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Model performance section — always shown */}
        <div className="mt-md">
          <motion.div variants={fadeUp} initial="hidden" animate="visible" className="mb-6">
            <span className="text-xs text-primary uppercase tracking-widest">Model performance</span>
            <h2 className="font-grotesk font-bold text-xl text-on-surface mt-1">All 4 models compared</h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md mb-md">
            <div className="bg-surface-container border border-outline-variant p-md">
              <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-4">
                Performance across all metrics
              </div>
              <MetricsGroupedBar />
            </div>
            <div className="bg-surface-container border border-outline-variant p-md">
              <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-4">
                Accuracy comparison
              </div>
              <AccuracyComparisonBar />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            <div className="bg-surface-container border border-outline-variant p-md">
              <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-4">
                Model performance radar
              </div>
              <ModelComparisonRadar />
            </div>
            <div className="bg-surface-container border border-outline-variant p-md">
              <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-4">
                Complexity vs performance
              </div>
              <ComplexityBubble />
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  )
}
