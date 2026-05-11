import { Link } from 'react-router-dom'
import { Github, Linkedin, ExternalLink } from 'lucide-react'

const COL1 = [
  { label: 'Verify', path: '/verify' },
  { label: 'Approach', path: '/approach' },
  { label: 'Models', path: '/models' },
]
const COL2 = [
  { label: 'Dataset', path: '/dataset' },
  { label: 'Analytics', path: '/analytics' },
  { label: 'Dashboard', path: '/dashboard' },
]

export default function Footer() {
  return (
    <footer className="border-t border-outline-variant bg-surface-container-lowest">
      <div className="max-w-7xl mx-auto px-gutter py-lg grid grid-cols-1 md:grid-cols-3 gap-lg">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 border border-primary flex items-center justify-center">
              <span className="text-primary text-xs font-grotesk font-bold">O</span>
            </div>
            <span className="font-grotesk font-semibold text-on-surface tracking-widest text-sm uppercase">ORION</span>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed max-w-xs">
            AI-powered political fact-checking system. Four NLP models working in ensemble to classify claim veracity.
          </p>
          <div className="flex items-center gap-3 mt-4">
            <a
              href="https://github.com/Pra1hamCodes"
              target="_blank"
              rel="noopener noreferrer"
              className="text-on-surface-variant hover:text-primary transition-colors"
              aria-label="GitHub"
            >
              <Github size={16} />
            </a>
            <a
              href="https://linkedin.com/in/prathmesh-pandey1103"
              target="_blank"
              rel="noopener noreferrer"
              className="text-on-surface-variant hover:text-primary transition-colors"
              aria-label="LinkedIn"
            >
              <Linkedin size={16} />
            </a>
          </div>
        </div>

        <div className="flex gap-lg">
          <div className="flex flex-col gap-3">
            <span className="text-xs text-on-surface-variant uppercase tracking-widest font-medium mb-1">System</span>
            {COL1.map(({ label, path }) => (
              <Link key={path} to={path} className="text-sm text-on-surface-variant hover:text-on-surface transition-colors">
                {label}
              </Link>
            ))}
          </div>
          <div className="flex flex-col gap-3">
            <span className="text-xs text-on-surface-variant uppercase tracking-widest font-medium mb-1">Data</span>
            {COL2.map(({ label, path }) => (
              <Link key={path} to={path} className="text-sm text-on-surface-variant hover:text-on-surface transition-colors">
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-xs text-on-surface-variant uppercase tracking-widest font-medium mb-1">About</span>
          <p className="text-sm text-on-surface-variant">
            Built by{' '}
            <a
              href="https://linkedin.com/in/prathmesh-pandey1103"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Prathmesh Pandey
            </a>
          </p>
          <a
            href="https://github.com/Pra1hamCodes/orion"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm text-on-surface-variant hover:text-on-surface transition-colors"
          >
            <span>View source</span>
            <ExternalLink size={12} />
          </a>
          <p className="text-xs text-on-surface-variant mt-auto">
            Trained on PolitiFact — 500+ fact-checked claims.
          </p>
        </div>
      </div>

      <div className="border-t border-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter py-4 flex items-center justify-between">
          <span className="text-xs text-on-surface-variant">
            © 2026 ORION. Research purposes only.
          </span>
          <span className="text-xs text-on-surface-variant">
            M4 Ensemble · 95.6% accuracy
          </span>
        </div>
      </div>
    </footer>
  )
}
