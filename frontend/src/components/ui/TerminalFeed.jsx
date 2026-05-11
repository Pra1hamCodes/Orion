import { useEffect, useRef } from 'react'

export default function TerminalFeed({ lines = [], maxLines = 12, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight
    }
  }, [lines])

  return (
    <div
      ref={ref}
      className={`bg-surface-container-lowest border border-outline-variant font-mono text-xs overflow-y-auto p-sm ${className}`}
      style={{ maxHeight: '240px' }}
    >
      {lines.length === 0 ? (
        <span className="text-on-surface-variant opacity-50">Awaiting input...</span>
      ) : (
        lines.slice(-maxLines).map((line, i) => (
          <div key={i} className="flex gap-2 leading-relaxed">
            <span className="text-primary select-none flex-shrink-0">›</span>
            <span className={line.type === 'error' ? 'text-error' : line.type === 'success' ? 'text-primary' : 'text-on-surface-variant'}>
              {line.text}
            </span>
          </div>
        ))
      )}
      <div className="terminal-cursor text-primary" />
    </div>
  )
}
