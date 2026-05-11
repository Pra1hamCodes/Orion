import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Download } from 'lucide-react'
import { pageVariants, fadeUp, cardStagger, cardItem } from '../utils/animations'
import { useAuth } from '../hooks/useAuth'
import { getHistory, exportHistory } from '../api/predict'
import ScanlineTable from '../components/ui/ScanlineTable'
import VerificationChip from '../components/ui/VerificationChip'
import StatusBadge from '../components/ui/StatusBadge'
import PredictionTimeline from '../components/charts/PredictionTimeline'
import { truncate, formatDate } from '../utils/formatters'
import { MODEL_NAMES } from '../utils/constants'
import { Link } from 'react-router-dom'
import client from '../api/client'

const COLUMNS = [
  { key: 'claim', label: 'Claim', render: v => <span title={v}>{truncate(v, 60)}</span> },
  { key: 'verdict', label: 'Verdict', render: v => <VerificationChip verdict={v} size="sm" /> },
  { key: 'confidence', label: 'Confidence', render: v => v ? `${(v * 100).toFixed(1)}%` : '—' },
  { key: 'model_used', label: 'Model', render: v => MODEL_NAMES[v] || v },
  { key: 'created_at', label: 'Date', render: v => formatDate(v) },
]

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth()
  const [history, setHistory] = useState([])
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user) return
    setLoading(true)
    getHistory(100).then(data => {
      setHistory(data.predictions || [])
    }).catch(() => {}).finally(() => setLoading(false))

    client.get('/health').then(r => setStatus(r.data)).catch(() => {})
  }, [user])

  const handleExport = async () => {
    try {
      const blob = await client.post('/history/export', {}, { responseType: 'blob' }).then(r => r.data)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = 'orion_history.csv'; a.click()
      URL.revokeObjectURL(url)
    } catch {}
  }

  const timelineData = (() => {
    const counts = {}
    history.forEach(h => {
      const day = (h.created_at || '').slice(0, 10)
      if (day) counts[day] = (counts[day] || 0) + 1
    })
    return Object.entries(counts).sort().map(([date, count]) => ({ date, count }))
  })()

  if (authLoading) return null

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-gutter pt-28 pb-xl text-center">
        <h2 className="font-grotesk font-bold text-2xl text-on-surface mb-4">Sign in required</h2>
        <p className="text-on-surface-variant mb-6">Your prediction history is stored per account.</p>
        <Link
          to="/login"
          className="clip-cta bg-primary text-on-primary px-6 py-3 font-grotesk font-semibold inline-block"
        >
          Sign in
        </Link>
      </div>
    )
  }

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <div className="max-w-7xl mx-auto px-gutter pt-28 pb-xl">
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="mb-8 flex items-start justify-between flex-wrap gap-4">
          <div>
            <span className="text-xs text-primary uppercase tracking-widest">Personal workspace</span>
            <h1 className="font-grotesk font-bold text-3xl text-on-surface mt-1">Dashboard</h1>
            <p className="text-on-surface-variant mt-1 text-sm">Welcome back, {user.username}</p>
          </div>
          {status && (
            <StatusBadge
              status={status.inference_live ? 'live' : 'fallback'}
              label={status.inference_live ? 'Models live' : 'Fallback mode'}
            />
          )}
        </motion.div>

        <motion.div
          variants={cardStagger}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-3 gap-px border border-outline-variant mb-8"
        >
          {[
            { label: 'Total predictions', value: history.length },
            { label: 'This week', value: history.filter(h => {
              const d = new Date(h.created_at)
              return (Date.now() - d.getTime()) < 7 * 86400 * 1000
            }).length },
            { label: 'Most used model', value: (() => {
              const counts = {}
              history.forEach(h => { counts[h.model_used] = (counts[h.model_used] || 0) + 1 })
              const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
              return top ? MODEL_NAMES[top[0]] || top[0] : '—'
            })() },
          ].map(({ label, value }) => (
            <motion.div key={label} variants={cardItem} className="bg-surface-container p-md text-center">
              <div className="text-xs text-on-surface-variant uppercase tracking-widest">{label}</div>
              <div className="font-grotesk font-bold text-2xl text-on-surface mt-1">{value}</div>
            </motion.div>
          ))}
        </motion.div>

        {timelineData.length > 1 && (
          <div className="bg-surface-container border border-outline-variant p-md mb-6">
            <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-4">Prediction activity</div>
            <PredictionTimeline data={timelineData} />
          </div>
        )}

        <div className="bg-surface-container border border-outline-variant p-md">
          <div className="flex items-center justify-between mb-4">
            <div className="text-xs text-on-surface-variant uppercase tracking-widest">Recent predictions</div>
            {history.length > 0 && (
              <button
                onClick={handleExport}
                className="flex items-center gap-1 text-xs text-on-surface-variant hover:text-primary transition-colors"
              >
                <Download size={12} />
                Export
              </button>
            )}
          </div>
          <ScanlineTable
            columns={COLUMNS}
            rows={history.slice(0, 50)}
            className={loading ? 'opacity-60' : ''}
          />
        </div>
      </div>
    </motion.div>
  )
}
