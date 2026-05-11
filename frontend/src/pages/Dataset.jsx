import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Search, Download, RefreshCw } from 'lucide-react'
import { pageVariants, fadeUp } from '../utils/animations'
import { getDataset, getDatasetStats } from '../api/dataset'
import ScanlineTable from '../components/ui/ScanlineTable'
import VerificationChip from '../components/ui/VerificationChip'
import LabelDistribution from '../components/charts/LabelDistribution'
import { truncate, formatDate } from '../utils/formatters'
import client from '../api/client'

const COLUMNS = [
  { key: 'id', label: '#', width: '48px' },
  { key: 'claim', label: 'Claim', render: (v) => <span title={v}>{truncate(v, 72)}</span> },
  { key: 'verdict', label: 'Verdict', render: (v) => <VerificationChip verdict={v} size="sm" /> },
  { key: 'speaker', label: 'Speaker', render: (v) => truncate(v, 24) },
  { key: 'date', label: 'Date', render: (v) => formatDate(v) },
]

export default function Dataset() {
  const [rows, setRows] = useState([])
  const [stats, setStats] = useState(null)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [verdict, setVerdict] = useState('')
  const [loading, setLoading] = useState(false)
  const LIMIT = 20

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getDataset({ page, limit: LIMIT, search: search || undefined, verdict: verdict || undefined })
      setRows(data.items || [])
      setTotal(data.total || 0)
    } catch {}
    setLoading(false)
  }, [page, search, verdict])

  useEffect(() => { load() }, [load])
  useEffect(() => { getDatasetStats().then(setStats).catch(() => {}) }, [])

  const handleExport = async () => {
    try {
      const blob = await client.get('/dataset/export', { responseType: 'blob' }).then(r => r.data)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = 'orion_dataset.csv'; a.click()
      URL.revokeObjectURL(url)
    } catch {}
  }

  const totalPages = Math.ceil(total / LIMIT)

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <div className="max-w-7xl mx-auto px-gutter pt-28 pb-xl">
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="mb-8">
          <span className="text-xs text-primary uppercase tracking-widest">Training corpus</span>
          <h1 className="font-grotesk font-bold text-3xl text-on-surface mt-1">Dataset explorer</h1>
          <p className="text-on-surface-variant mt-2 text-sm">
            {total} claims scraped from PolitiFact across 8 verdict categories.
          </p>
        </motion.div>

        {stats && (
          <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-px border border-outline-variant">
            <div className="bg-surface-container p-md">
              <div className="text-xs text-on-surface-variant uppercase tracking-widest">Total claims</div>
              <div className="font-grotesk font-bold text-2xl text-primary mt-1">{stats.total}</div>
            </div>
            <div className="bg-surface-container p-md">
              <div className="text-xs text-on-surface-variant uppercase tracking-widest">Unique speakers</div>
              <div className="font-grotesk font-bold text-2xl text-on-surface mt-1">{stats.speakers}</div>
            </div>
            <div className="bg-surface-container p-md md:col-span-2">
              <div className="text-xs text-on-surface-variant uppercase tracking-widest mb-2">Label distribution</div>
              <LabelDistribution data={stats.verdicts} />
            </div>
          </div>
        )}

        <div className="flex gap-3 mb-4 flex-wrap">
          <div className="flex items-center gap-2 bg-surface-container border border-outline-variant px-sm flex-1 min-w-48">
            <Search size={14} className="text-on-surface-variant flex-shrink-0" />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
              placeholder="Search claims..."
              className="bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none py-2 w-full"
            />
          </div>
          <select
            value={verdict}
            onChange={e => { setVerdict(e.target.value); setPage(1) }}
            className="bg-surface-container border border-outline-variant text-on-surface-variant text-sm px-sm py-2 focus:outline-none"
          >
            <option value="">All verdicts</option>
            {['true', 'mostly-true', 'half-true', 'barely-true', 'false', 'pants-fire', 'full-flop', 'half-flip'].map(v => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
          <button
            onClick={load}
            className="border border-outline-variant text-on-surface-variant hover:text-on-surface px-sm py-2 transition-colors"
          >
            <RefreshCw size={14} />
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 border border-outline text-on-surface-variant hover:text-primary hover:border-primary transition-colors px-sm py-2 text-sm"
          >
            <Download size={14} />
            Export CSV
          </button>
        </div>

        <ScanlineTable
          columns={COLUMNS}
          rows={rows}
          className={loading ? 'opacity-60' : ''}
        />

        <div className="flex items-center justify-between mt-4">
          <span className="text-xs text-on-surface-variant">
            {Math.min((page - 1) * LIMIT + 1, total)}–{Math.min(page * LIMIT, total)} of {total}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="border border-outline-variant text-on-surface-variant hover:text-on-surface disabled:opacity-40 px-3 py-1 text-sm transition-colors"
            >
              ←
            </button>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="border border-outline-variant text-on-surface-variant hover:text-on-surface disabled:opacity-40 px-3 py-1 text-sm transition-colors"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
