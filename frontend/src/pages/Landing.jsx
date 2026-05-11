import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import GlobeScene from '../components/three/GlobeScene'
import { pageVariants, fadeUp, cardStagger, cardItem, useCountUp, useTypewriter, useInView } from '../utils/animations'
import TealButton from '../components/ui/TealButton'
import DataCard from '../components/ui/DataCard'
import { MODEL_ACCURACY } from '../utils/constants'

const HEADLINE = 'Fact-checking at machine speed.'

const FEATURES = [
  { title: 'Multi-Model Ensemble', desc: 'Four NLP models vote: DistilBERT, RoBERTa, DeBERTa-v3 and a stacking meta-learner for 95.6% accuracy.' },
  { title: '8 Verdict Classes', desc: 'True, Mostly-True, Half-True, Barely-True, False, Pants-Fire, Full-Flop, Half-Flip — full PolitiFact taxonomy.' },
  { title: 'Calibrated Confidence', desc: 'Per-class probability distributions with calibration metrics so you know when to trust the result.' },
  { title: 'Real Data Foundation', desc: 'Trained on 500+ PolitiFact claims scraped, cleaned, and stratified across speakers and subjects.' },
]

function StatsRow() {
  const [ref, inView] = useInView()
  const acc = useCountUp(95.6, 1400, inView)
  const claims = useCountUp(500, 1200, inView)
  const models = useCountUp(4, 800, inView)

  return (
    <div ref={ref} className="grid grid-cols-3 gap-px border border-outline-variant">
      {[
        { val: `${acc}%`, label: 'M4 Accuracy' },
        { val: `${claims}+`, label: 'Training Claims' },
        { val: models, label: 'NLP Models' },
      ].map(({ val, label }) => (
        <div key={label} className="bg-surface-container p-md text-center">
          <div className="font-grotesk font-bold text-3xl text-primary">{val}</div>
          <div className="text-xs text-on-surface-variant mt-1 uppercase tracking-widest">{label}</div>
        </div>
      ))}
    </div>
  )
}

export default function Landing() {
  const typed = useTypewriter(HEADLINE, 35)

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <section className="relative min-h-screen flex flex-col justify-center overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-60" />
        <div className="absolute right-0 top-0 w-full md:w-1/2 h-full opacity-60">
          <GlobeScene />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-gutter pt-32 pb-lg">
          <motion.div variants={fadeUp} initial="hidden" animate="visible" className="max-w-xl">
            <div className="flex items-center gap-2 mb-6">
              <span className="h-px w-8 bg-primary" />
              <span className="text-xs text-primary uppercase tracking-widest font-grotesk font-semibold">
                Intelligence System
              </span>
            </div>

            <h1 className="font-grotesk font-bold text-4xl md:text-5xl text-on-surface leading-tight mb-2 min-h-[3em]">
              {typed}
              <span className="terminal-cursor text-primary" />
            </h1>

            <p className="text-on-surface-variant text-lg mt-4 mb-8 leading-relaxed">
              ORION applies state-of-the-art NLP to political claims, surfacing the likely verdict with confidence scores and model-level transparency.
            </p>

            <div className="flex flex-wrap gap-3">
              <TealButton as="link">
                <Link to="/verify" className="block">Verify a claim</Link>
              </TealButton>
              <Link
                to="/approach"
                className="border border-outline text-on-surface-variant hover:text-on-surface hover:border-on-surface transition-colors px-6 py-3 text-sm font-semibold font-grotesk"
              >
                How it works
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-gutter py-lg">
        <StatsRow />
      </section>

      <section className="max-w-7xl mx-auto px-gutter pb-xl">
        <motion.div
          variants={cardStagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mb-8"
        >
          <motion.div variants={cardItem}>
            <span className="text-xs text-on-surface-variant uppercase tracking-widest">System capabilities</span>
            <h2 className="font-grotesk font-bold text-2xl text-on-surface mt-1">Built for accuracy, not demos.</h2>
          </motion.div>
        </motion.div>

        <motion.div
          variants={cardStagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 gap-px border border-outline-variant"
        >
          {FEATURES.map((f) => (
            <motion.div key={f.title} variants={cardItem} className="bg-surface-container p-md">
              <div className="h-px w-6 bg-primary mb-4" />
              <h3 className="font-grotesk font-semibold text-on-surface mb-2">{f.title}</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="border-t border-outline-variant bg-surface-container-lowest py-xl">
        <div className="max-w-7xl mx-auto px-gutter text-center">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="font-grotesk font-bold text-3xl text-on-surface mb-4">
              Ready to verify?
            </h2>
            <p className="text-on-surface-variant mb-8 max-w-md mx-auto">
              Paste any political claim and get a verdict from our ensemble of four NLP models.
            </p>
            <Link
              to="/verify"
              className="clip-cta bg-primary text-on-primary px-8 py-4 font-grotesk font-semibold text-base inline-block hover:bg-primary-fixed transition-colors"
            >
              Start verifying →
            </Link>
          </motion.div>
        </div>
      </section>
    </motion.div>
  )
}
