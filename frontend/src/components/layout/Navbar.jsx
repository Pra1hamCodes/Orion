import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, User, LogOut } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { NAV_LINKS } from '../../utils/constants'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setOpen(false) }, [location.pathname])

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-surface-container-lowest border-b border-outline-variant' : 'bg-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-gutter flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 border border-primary flex items-center justify-center">
            <span className="text-primary text-xs font-grotesk font-bold tracking-widest">O</span>
          </div>
          <span className="font-grotesk font-semibold text-on-surface tracking-widest text-sm uppercase">
            ORION
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map(({ label, path }) => (
            <Link
              key={path}
              to={path}
              className={`text-sm font-medium transition-colors duration-200 ${
                location.pathname === path
                  ? 'text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-xs text-on-surface-variant font-medium">
                {user.username}
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-xs text-on-surface-variant hover:text-error transition-colors"
              >
                <LogOut size={14} />
                <span>Sign out</span>
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm text-on-surface-variant hover:text-on-surface transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="clip-cta bg-primary text-on-primary px-4 py-2 text-sm font-semibold font-grotesk hover:bg-primary-fixed transition-colors"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden text-on-surface-variant hover:text-on-surface transition-colors"
          onClick={() => setOpen(v => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden bg-surface-container-low border-b border-outline-variant"
          >
            <div className="px-gutter py-4 flex flex-col gap-4">
              {NAV_LINKS.map(({ label, path }) => (
                <Link
                  key={path}
                  to={path}
                  className={`text-sm font-medium ${
                    location.pathname === path ? 'text-primary' : 'text-on-surface-variant'
                  }`}
                >
                  {label}
                </Link>
              ))}
              <div className="border-t border-outline-variant pt-4 flex flex-col gap-3">
                {user ? (
                  <button onClick={handleLogout} className="text-left text-sm text-error">Sign out</button>
                ) : (
                  <>
                    <Link to="/login" className="text-sm text-on-surface-variant">Sign in</Link>
                    <Link to="/signup" className="clip-cta bg-primary text-on-primary px-4 py-2 text-sm font-semibold text-center">
                      Get started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
