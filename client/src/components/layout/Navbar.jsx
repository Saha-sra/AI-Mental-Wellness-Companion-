import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { motion } from 'framer-motion'

export default function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const { user } = useAuth()

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 12,
        marginBottom: 32,
        padding: '0 4px',
      }}
    >
      {/* Tagline */}
      <div style={{ flex: 1, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        {user && <span>Good {getTimeGreeting()}, <strong style={{ color: 'var(--text-secondary)' }}>{user.name?.split(' ')[0]}</strong> 💜</span>}
      </div>

      {/* Theme toggle */}
      <motion.button
        onClick={toggleTheme}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        style={{
          width: 42, height: 42, borderRadius: 12,
          background: 'var(--bg-glass)',
          border: '1px solid var(--border)',
          cursor: 'pointer',
          fontSize: '1.1rem',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backdropFilter: 'blur(10px)',
          color: 'var(--text-primary)',
        }}
        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        {theme === 'dark' ? '☀️' : '🌙'}
      </motion.button>
    </motion.header>
  )
}

function getTimeGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}
