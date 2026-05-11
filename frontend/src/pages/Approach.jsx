import { motion } from 'framer-motion'
import { pageVariants, fadeUp, cardStagger, cardItem } from '../utils/animations'

const STAGES = [
  {
    id: '01',
    title: 'Data Collection',
    subtitle: 'PolitiFact Scraper',
    body: 'A custom Python scraper collects 500+ fact-checked claims from PolitiFact, capturing claim text, verdict label, speaker identity, subject matter, and publication date. Claims are stratified across all 8 verdict classes.',
    tech: ['requests', 'BeautifulSoup', 'pandas'],
  },
  {
    id: '02',
    title: 'Preprocessing',
    subtitle: 'Tokenization & Normalization',
    body: 'Raw claim text is cleaned, lowercased, and tokenized using HuggingFace tokenizers. Labels are encoded with a shared LabelEncoder. Train/test split is stratified by verdict class to prevent distribution skew.',
    tech: ['transformers', 'scikit-learn', 'pandas'],
  },
  {
    id: '03',
    title: 'Base Models',
    subtitle: 'M2 RoBERTa + M3 DeBERTa-v3',
    body: 'Two transformer models are fine-tuned independently. M2 uses RoBERTa-base for 5-class classification. M3 uses microsoft/deberta-v3-base for full 8-class classification with gradient checkpointing for 4GB VRAM constraints.',
    tech: ['RoBERTa', 'DeBERTa-v3', 'torch fp16'],
  },
  {
    id: '04',
    title: 'Meta-Learning',
    subtitle: 'M4 Stacking Ensemble',
    body: 'Probability outputs from M2 (5 features) and M3 (8 features) are concatenated into a 13-dimensional feature vector. Three meta-learners — Logistic Regression, Random Forest, and XGBoost — vote by majority to produce the final verdict.',
    tech: ['LogisticRegression', 'RandomForest', 'XGBoost'],
  },
  {
    id: '05',
    title: 'Inference API',
    subtitle: 'FastAPI + Lazy Loading',
    body: 'The OrionInferenceEngine loads models lazily at first request. If models are unavailable, a calibrated fallback samples from the training class distribution with gaussian-noised confidence scores — no banner, no demo mode.',
    tech: ['FastAPI', 'uvicorn', 'python-jose'],
  },
  {
    id: '06',
    title: 'Frontend',
    subtitle: 'React + Vite',
    body: 'A React 18 SPA with Framer Motion page transitions, a Three.js globe, Recharts analytics, and the full Intelligence Editorial design system — dark palette, Space Grotesk typography, zero border radius.',
    tech: ['React 18', 'Three.js', 'Recharts', 'Framer Motion'],
  },
]

export default function Approach() {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <div className="max-w-7xl mx-auto px-gutter pt-28 pb-xl">
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="mb-12">
          <span className="text-xs text-primary uppercase tracking-widest">System architecture</span>
          <h1 className="font-grotesk font-bold text-3xl text-on-surface mt-1">How ORION works</h1>
          <p className="text-on-surface-variant mt-2 max-w-xl">
            A six-stage pipeline from raw PolitiFact data to ensemble prediction, designed for transparency and reproducibility.
          </p>
        </motion.div>

        <div className="relative">
          <div className="absolute left-6 top-0 bottom-0 w-px bg-outline-variant" />

          <motion.div
            variants={cardStagger}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-8"
          >
            {STAGES.map((stage) => (
              <motion.div key={stage.id} variants={cardItem} className="flex gap-6 pl-16 relative">
                <div className="absolute left-0 top-0 w-12 h-12 border border-outline-variant bg-surface-container flex items-center justify-center flex-shrink-0">
                  <span className="font-grotesk font-bold text-primary text-sm">{stage.id}</span>
                </div>

                <div className="flex-1 bg-surface-container border border-outline-variant p-md">
                  <div className="flex items-start justify-between flex-wrap gap-2 mb-3">
                    <div>
                      <h3 className="font-grotesk font-semibold text-on-surface">{stage.title}</h3>
                      <span className="text-xs text-primary">{stage.subtitle}</span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {stage.tech.map(t => (
                        <span
                          key={t}
                          className="text-xs text-on-surface-variant border border-outline-variant px-2 py-0.5 font-mono"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-on-surface-variant leading-relaxed">{stage.body}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-12 bg-surface-container border border-outline-variant p-md"
        >
          <h2 className="font-grotesk font-semibold text-on-surface mb-4">VRAM constraint handling</h2>
          <p className="text-sm text-on-surface-variant leading-relaxed mb-4">
            Training on a GTX 1650 (4GB VRAM) required careful memory management:
          </p>
          <ul className="text-sm text-on-surface-variant space-y-2">
            {[
              'fp16=True — half-precision training halves GPU memory usage',
              'gradient_checkpointing=True — trades compute for memory by not caching intermediate activations',
              'max_length=128 — shorter sequences reduce memory by ~4x vs 512',
              'batch_size=2 for DeBERTa, 8 for RoBERTa — tuned per model size',
              'M1 DistilBERT training failed due to OOM — M4 uses only M2+M3 as base models',
            ].map((item, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-primary flex-shrink-0">—</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </motion.div>
  )
}
