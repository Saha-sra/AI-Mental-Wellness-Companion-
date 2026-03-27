import { motion } from 'framer-motion'

export default function LoadingSpinner({ fullScreen = false, size = 40, text = '' }) {
  const spinner = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <motion.div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          border: '3px solid rgba(102,126,234,0.2)',
          borderTopColor: '#667eea',
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
      />
      {text && <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{text}</p>}
    </div>
  )

  if (fullScreen) {
    return (
      <div style={{
        position: 'fixed', inset: 0,
        background: 'var(--bg-base)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 20, zIndex: 9999,
      }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ fontSize: '3rem' }}
        >🌸</motion.div>
        {spinner}
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Loading Serenity...</p>
      </div>
    )
  }

  return spinner
}
