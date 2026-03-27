import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { habitsService, wellnessService } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import LoadingSpinner from '../components/common/LoadingSpinner'

const HABIT_ICONS = {
  meditation: '🧘', exercise: '💪', 'deep-breathing': '🌬️', journaling: '📖',
  gratitude: '🙏', reading: '📚', hydration: '💧', 'sleep-8h': '💤',
  'no-phone-morning': '🚫📱', 'nature-walk': '🌲', 'social-connection': '📞',
  'healthy-eating': '🥗', stretching: '🤸', custom: '✨'
}

export default function Habits() {
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState([])
  const [todayLogs, setTodayLogs] = useState([])
  const [recommendations, setRecommendations] = useState([])
  const { user, updateUser } = useAuth()
  const [isAdding, setIsAdding] = useState(false)
  const [newHabit, setNewHabit] = useState({ habit: 'meditation', customName: '' })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [habitsRes, todayRes, recRes] = await Promise.all([
        habitsService.getAll({ days: 30 }),
        habitsService.getToday(),
        wellnessService.getRecommendations()
      ])
      setSummary(habitsRes.data.summary || [])
      setTodayLogs(todayRes.data.data || [])
      setRecommendations(recRes.data.data || [])
    } catch (e) {
      toast.error('Failed to load tracking data')
    } finally {
      setLoading(false)
    }
  }

  const toggleHabit = async (habitId, isCompleted) => {
    try {
      // Find habit info
      let habitKey = habitId
      let customName = ''
      const existingSummary = summary.find(s => s.habit === habitId)
      
      const res = await habitsService.log({
        habit: habitKey,
        customName: customName,
        completed: !isCompleted
      })
      
      const data = res.data
      
      // Fast local update
      setTodayLogs(prev => {
        const idx = prev.findIndex(l => l.habit === habitKey)
        if (idx >= 0) {
          const newLogs = [...prev]
          newLogs[idx] = { ...newLogs[idx], completed: !isCompleted }
          return newLogs
        }
        return [...prev, data.data]
      })
      
      if (!isCompleted) {
        toast.success(`+${data.xpEarned} XP! Keep it up! ✨`)
        if (data.newBadges?.length > 0) {
          toast.success(`New badge unlocked: ${data.newBadges[0].name} ${data.newBadges[0].icon}`)
        }
        updateUser({ wellness: { ...user.wellness, xp: user.wellness.xp + data.xpEarned }})
      }
      
      // Sync background
      fetchData()
    } catch (e) {
      toast.error('Failed to update habit')
    }
  }

  const handleAdd = async () => {
    try {
      await habitsService.log({
        habit: newHabit.habit,
        customName: newHabit.customName,
        completed: true
      })
      toast.success('Habit added & completed for today!')
      setIsAdding(false)
      fetchData()
    } catch (e) {
      toast.error('Failed to add habit')
    }
  }

  if (loading) return <LoadingSpinner fullScreen />

  // Create list of active habits (either completed today or in summary)
  const activeHabitIds = new Set([...summary.map(s => s.habit), ...todayLogs.map(l => l.habit)])
  const activeHabits = Array.from(activeHabitIds).map(id => {
    const summaryItem = summary.find(s => s.habit === id) || { currentStreak: 0, totalCompleted: 0 }
    const todayItem = todayLogs.find(l => l.habit === id)
    return {
      id,
      name: id.replace(/-/g, ' '),
      icon: HABIT_ICONS[id] || '✨',
      streak: summaryItem.currentStreak,
      total: summaryItem.totalCompleted,
      isCompletedToday: todayItem?.completed || false
    }
  })

  // Ensure minimum default habits if none exist
  if (activeHabits.length === 0) {
    activeHabits.push(
      { id: 'meditation', name: 'meditation', icon: '🧘', streak: 0, total: 0, isCompletedToday: false },
      { id: 'reading', name: 'reading', icon: '📚', streak: 0, total: 0, isCompletedToday: false },
      { id: 'hydration', name: 'hydration', icon: '💧', streak: 0, total: 0, isCompletedToday: false }
    )
  }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Daily Habits ✅</h1>
          <p className="page-subtitle">Consistency is key. Build routines that boost your mental wellness.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsAdding(true)}>+ Add Habit</button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: 'auto' }} 
            exit={{ opacity: 0, height: 0 }}
            className="glass-card mb-6" style={{ padding: 24, overflow: 'hidden' }}
          >
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16 }}>Track New Habit</h3>
            <div className="flex gap-4">
              <select 
                className="input-field" 
                value={newHabit.habit} 
                onChange={e => setNewHabit({ ...newHabit, habit: e.target.value })}
                style={{ flex: 1 }}
              >
                {Object.keys(HABIT_ICONS).map(h => (
                  <option key={h} value={h}>{HABIT_ICONS[h]} {h.replace(/-/g, ' ')}</option>
                ))}
              </select>
              {newHabit.habit === 'custom' && (
                <input 
                  className="input-field" 
                  placeholder="Custom name..." 
                  value={newHabit.customName}
                  onChange={e => setNewHabit({...newHabit, customName: e.target.value})}
                  style={{ flex: 1 }}
                />
              )}
              <button className="btn btn-primary" onClick={handleAdd}>Add to Today</button>
              <button className="btn btn-ghost" onClick={() => setIsAdding(false)}>Cancel</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid-3 mb-6">
        {activeHabits.map((habit, i) => (
          <motion.div 
            key={habit.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card"
            style={{ 
              padding: 24, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              border: habit.isCompletedToday ? '1px solid var(--primary)' : '1px solid var(--border)',
              background: habit.isCompletedToday ? 'rgba(102,126,234,0.05)' : 'var(--bg-card)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div 
                style={{ 
                  width: 48, height: 48, borderRadius: 16, 
                  background: habit.isCompletedToday ? 'var(--primary)' : 'var(--bg-glass)',
                  color: habit.isCompletedToday ? 'white' : 'var(--text-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem',
                  boxShadow: habit.isCompletedToday ? '0 0 20px rgba(102,126,234,0.4)' : 'none',
                  transition: 'all 0.3s'
                }}
              >
                {habit.icon}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '1rem', textTransform: 'capitalize' }}>
                  {habit.name}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  🔥 {habit.streak} day streak • {habit.total} total
                </div>
              </div>
            </div>

            <motion.button 
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => toggleHabit(habit.id, habit.isCompletedToday)}
              style={{
                width: 36, height: 36, borderRadius: '50%',
                background: habit.isCompletedToday ? '#56ab2f' : 'transparent',
                border: habit.isCompletedToday ? 'none' : '2px solid var(--border)',
                color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', transition: 'all 0.2s', fontSize: '1.2rem'
              }}
            >
              {habit.isCompletedToday && '✓'}
            </motion.button>
          </motion.div>
        ))}
      </div>

      {recommendations.length > 0 && (
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16 }}>AI Suggested Activities</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 20 }}>Based on your recent mood patterns, Serenity recommends these habits:</p>
          
          <div className="grid-3">
            {recommendations.slice(0, 3).map((rec, i) => (
              <div key={i} style={{ padding: 16, background: 'var(--bg-base)', borderRadius: 12, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>{rec.emoji}</div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 4 }}>{rec.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{rec.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
