import { useEffect, useState } from 'react'
import { getAnalyticsAll } from '../api/analytics'

export function useAnalytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getAnalyticsAll()
      .then(setData)
      .catch(e => setError(e.response?.data?.detail || 'Failed to load analytics'))
      .finally(() => setLoading(false))
  }, [])

  return { data, loading, error }
}
