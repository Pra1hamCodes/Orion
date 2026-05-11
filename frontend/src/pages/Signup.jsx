import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { pageVariants, fadeUp } from '../utils/animations'
import { useAuth } from '../hooks/useAuth'
import TealButton from '../components/ui/TealButton'

export default function Signup() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signup } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 8) { setError('Password must be at least 8 characters'); return }
    setLoading(true)
    try {
      await signup(username, email, password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed')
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
            <h1 className="font-grotesk font-bold text-2xl text-on-surface">Create account</h1>
            <p className="text-on-surface-variant text-sm mt-1">Start verifying claims with ORION</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="text-xs text-on-surface-variant uppercase tracking-widest block mb-2">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
                minLength={2}
                className="w-full bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant text-sm px-sm py-3 focus:outline-none focus:border-primary transition-colors"
                placeholder="yourname"
              />
            </div>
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
                minLength={8}
                className="w-full bg-surface-container border border-outline-variant text-on-surface placeholder:text-on-surface-variant text-sm px-sm py-3 focus:outline-none focus:border-primary transition-colors"
                placeholder="Min. 8 characters"
              />
            </div>

            {error && (
              <div className="border border-error text-error text-xs px-sm py-2">{error}</div>
            )}

            <TealButton type="submit" disabled={loading} className="w-full justify-center">
              {loading ? 'Creating account...' : 'Create account'}
            </TealButton>
          </form>

          <p className="text-center text-sm text-on-surface-variant mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </motion.div>
  )
}
