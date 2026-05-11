import { useState } from 'react'
import { predict } from '../api/predict'

export function usePrediction() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const run = async (claim, model = 'm4') => {
    setLoading(true)
    setError(null)
    try {
      const data = await predict(claim, model)
      setResult(data)
      return data
    } catch (e) {
      const msg = e.response?.data?.detail || 'Prediction failed'
      setError(msg)
      throw e
    } finally {
      setLoading(false)
    }
  }

  const reset = () => { setResult(null); setError(null) }

  return { result, loading, error, run, reset }
}
