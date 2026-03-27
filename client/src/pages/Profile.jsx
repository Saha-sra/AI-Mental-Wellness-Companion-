import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { wellnessService, authService } from '../services/api'
import LoadingSpinner from '../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user, updateUser } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProfileData()
  }, [])

  const fetchProfileData = async () => {
    try {
      const res = await wellnessService.getBadges()
      setData(res.data.data)
    } catch (e) {
      toast.error('Failed to load profile details')
    } finally {
      setLoading(false)
    }
  }

  const handleToneChange = async (e) => {
    try {
      const newTone = e.target.value
      await authService.updatePreferences({ aiTone: newTone })
      updateUser({ preferences: { ...user.preferences, aiTone: newTone } })
      toast.success('AI Companion tone updated!')
    } catch (e) {
      toast.error('Failed to update preferences')
    }
  }

  if (loading || !data) return <LoadingSpinner fullScreen />

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Profile & Settings 👤</h1>
        <p className="page-subtitle">Manage your account and gamification journey.</p>
      </div>

      <div className="grid-2 mb-6">
        {/* User Card */}
        <div className="glass-card" style={{ padding: 32, display: 'flex',flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', color: 'white', marginBottom: 20, boxShadow: '0 0 30px rgba(102,126,234,0.3)' }}>
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{user?.name}</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>{user?.email}</p>

          <div style={{ width: '100%', padding: '20px', background: 'var(--bg-base)', borderRadius: 16, border: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between mb-2">
              <span style={{ fontWeight: 600 }}>Level {data.level}</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{data.xp} XP</span>
            </div>
            <div className="xp-bar mb-2">
              <div className="xp-fill" style={{ width: `${(data.xp % 100)}%` }} />
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{data.xpToNextLevel} XP to Level {data.level + 1}</div>
          </div>
        </div>

        {/* Settings */}
        <div className="glass-card" style={{ padding: 32 }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 24 }}>App Preferences</h3>
          
          <div className="mb-6">
            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 500, marginBottom: 8 }}>AI Companion Tone</label>
            <select 
              className="input-field" 
              value={user?.preferences?.aiTone || 'friendly'}
              onChange={handleToneChange}
            >
              <option value="friendly">Friendly & Casual 💜</option>
              <option value="calm">Calm & Soothing 😌</option>
              <option value="motivating">Energetic & Motivating 🔥</option>
              <option value="therapist">Professional Therapist 📋</option>
            </select>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 6 }}>
              Changes how Serenity responds to you in chat.
            </p>
          </div>

          <div className="mb-6">
            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 500, marginBottom: 8 }}>Interface Theme</label>
            <div style={{ display: 'flex', gap: 12 }}>
              <button 
                className={`btn ${theme === 'dark' ? 'btn-primary' : 'btn-ghost'}`} 
                onClick={theme !== 'dark' ? toggleTheme : undefined}
                style={{ flex: 1 }}
              >
                🌙 Dark
              </button>
              <button 
                className={`btn ${theme === 'light' ? 'btn-primary' : 'btn-ghost'}`} 
                onClick={theme !== 'light' ? toggleTheme : undefined}
                style={{ flex: 1 }}
              >
                ☀️ Light
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Badges Collection */}
      <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: '40px 0 24px' }}>Your Collection 🏆</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
        {data.badges.map((badge, i) => (
          <div 
            key={badge.id} 
            className="glass-card flex items-center gap-4" 
            style={{ 
              padding: 20, 
              opacity: badge.unlocked ? 1 : 0.4,
              filter: badge.unlocked ? 'none' : 'grayscale(100%)'
            }}
          >
            <div style={{ 
              width: 50, height: 50, borderRadius: 12, 
              background: badge.unlocked ? 'linear-gradient(135deg,rgba(102,126,234,0.2),rgba(240,147,251,0.2))' : 'var(--bg-base)',
              border: badge.unlocked ? '1px solid rgba(102,126,234,0.3)' : '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem'
            }}>
              {badge.icon}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '1rem', color: badge.unlocked ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                {badge.name}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{badge.description}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
