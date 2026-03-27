import { NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import { useMood } from '../../context/MoodContext'

const NAV_ITEMS = [
  { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
  { path: '/chat',      icon: '💬', label: 'AI Companion' },
  { path: '/journal',   icon: '📖', label: 'Journal' },
  { path: '/mood',      icon: '🌡️', label: 'Mood Tracker' },
  { path: '/habits',    icon: '✅', label: 'Habits' },
  { path: '/analytics', icon: '📊', label: 'Analytics' },
  { path: '/garden',    icon: '🌿', label: 'Mind Garden' },
  { path: '/focus',     icon: '🎯', label: 'Focus Mode' },
  { path: '/profile',   icon: '👤', label: 'Profile' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const { moodColors } = useMood()
  const navigate = useNavigate()

  const wellness = user?.wellness || {}
  const xpInLevel = wellness.xp % 100
  const level = wellness.level || 1

  return (
    <motion.aside
      className="sidebar"
      initial={{ x: -260 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      {/* Logo */}
      <div style={{ marginBottom: 32, padding: '0 8px' }}>
        <motion.div
          className="flex items-center gap-3"
          whileHover={{ scale: 1.02 }}
          style={{ cursor: 'pointer' }}
          onClick={() => navigate('/dashboard')}
        >
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.2rem', boxShadow: '0 0 20px rgba(102,126,234,0.4)',
          }}>🌸</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>Serenity</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>AI Wellness</div>
          </div>
        </motion.div>
      </div>

      {/* User Level Card */}
      {user && (
        <motion.div
          className="glass-card"
          style={{ padding: '14px 16px', marginBottom: 24, borderRadius: 16 }}
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: `linear-gradient(135deg, ${moodColors.primary}, ${moodColors.secondary})`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1rem', fontWeight: 700, color: 'white',
            }}>
              {user.name?.[0]?.toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.name}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Level {level} • ⭐ {wellness.xp || 0} XP</div>
            </div>
          </div>
          <div className="xp-bar">
            <motion.div
              className="xp-fill"
              initial={{ width: 0 }}
              animate={{ width: `${xpInLevel}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 4, textAlign: 'right' }}>
            {xpInLevel}/100 XP to Level {level + 1}
          </div>
        </motion.div>
      )}

      {/* Navigation */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {NAV_ITEMS.map((item, i) => (
          <motion.div
            key={item.path}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <NavLink
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          </motion.div>
        ))}
      </nav>

      {/* Streak */}
      {user?.wellness?.streak > 0 && (
        <div className="glass-card" style={{ padding: '12px 16px', marginTop: 16, marginBottom: 12, borderRadius: 14 }}>
          <div className="flex items-center gap-2">
            <span style={{ fontSize: '1.2rem' }}>🔥</span>
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {user.wellness.streak} day streak!
              </div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Keep it up!</div>
            </div>
          </div>
        </div>
      )}

      {/* Logout */}
      <button
        onClick={logout}
        className="btn btn-ghost btn-sm"
        style={{ width: '100%', marginTop: 8, justifyContent: 'flex-start', gap: 10, padding: '10px 16px' }}
      >
        <span>🚪</span> Sign Out
      </button>
    </motion.aside>
  )
}
