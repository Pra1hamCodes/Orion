import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { pageVariants, fadeUp } from '../utils/animations'
import { useAuth } from '../hooks/useAuth'
import TealButton from '../components/ui/TealButton'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      <div className="min-h-screen flex items-center justify-center px-gutter py-xl">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="w-full max-w-sm"
        >
          <div className="mb-8 text-center">
            <div className="w-12 h-12 border border-primary flex items-center justify-center mx-auto mb-4">
              <span className="text-primary font-grotesk font-bold text-xl">O</span>
            </div>
            <h1 className="font-grotesk font-bold text-2xl text-on-surface">Sign in</h1>
            <p className="text-on-surface-variant text-sm mt-1">Access your ORION workspace</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="text-xs text-on-surface-variant uppercase tracking-widest block mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant text-sm px-sm py-3 focus:outline-none focus:border-primary transition-colors"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="text-xs text-on-surface-variant uppercase tracking-widest block mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="w-full bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant text-sm px-sm py-3 focus:outline-none focus:border-primary transition-colors"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="border border-error text-error text-xs px-sm py-2">{error}</div>
            )}

            <TealButton type="submit" disabled={loading} className="w-full justify-center">
              {loading ? 'Signing in...' : 'Sign in'}
            </TealButton>
          </form>

          <p className="text-center text-sm text-on-surface-variant mt-6">
            No account?{' '}
            <Link to="/signup" className="text-primary hover:underline">
              Create one
            </Link>
          </p>
        </motion.div>
      </div>
    </motion.div>
  )
}
