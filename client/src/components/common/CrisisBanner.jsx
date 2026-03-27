import { motion, AnimatePresence } from 'framer-motion'

const CRISIS_RESOURCES = [
  { name: 'iCall (India)', number: '9152987821', flag: '🇮🇳' },
  { name: 'Vandrevala Foundation', number: '1860-2662-345', flag: '🇮🇳' },
  { name: 'Crisis Text Line', number: 'Text HOME to 741741', flag: '🌍' },
]

export default function CrisisBanner({ visible, onDismiss }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="crisis-banner"
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <span style={{ fontSize: '1.5rem' }}>❤️</span>
              <div>
                <div style={{ fontWeight: 700, color: '#f64f59', fontSize: '0.95rem' }}>
                  You're not alone. Help is available.
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                  It sounds like you're going through something difficult. Please reach out:
                </div>
              </div>
            </div>
            <button
              onClick={onDismiss}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.2rem', padding: 4 }}
            >×</button>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 12 }}>
            {CRISIS_RESOURCES.map(r => (
              <div key={r.name} style={{
                background: 'rgba(246,79,89,0.1)', border: '1px solid rgba(246,79,89,0.2)',
                borderRadius: 10, padding: '8px 14px', fontSize: '0.8rem',
              }}>
                <span>{r.flag}</span> <strong>{r.name}</strong>: {r.number}
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
