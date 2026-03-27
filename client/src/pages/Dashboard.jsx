import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useMood } from '../context/MoodContext'
import { moodService, wellnessService, habitsService } from '../services/api'
import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts'
import LoadingSpinner from '../components/common/LoadingSpinner'

const QUICK_MOODS = [
  { emoji: '😊', label: 'Happy', value: 'happy', score: 8 },
  { emoji: '😌', label: 'Calm', value: 'calm', score: 7 },
  { emoji: '😔', label: 'Sad', value: 'sad', score: 3 },
  { emoji: '😰', label: 'Anxious', value: 'anxious', score: 4 },
  { emoji: '😤', label: 'Stressed', value: 'stressed', score: 3 },
  { emoji: '😐', label: 'Neutral', value: 'neutral', score: 5 },
]

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5 } }),
}

export default function Dashboard() {
  const { user } = useAuth()
  const { setCurrentMood, moodColors } = useMood()
  const navigate = useNavigate()
  const [moodData, setMoodData] = useState([])
  const [recommendations, setRecommendations] = useState([])
  const [prediction, setPrediction] = useState(null)
  const [loading, setLoading] = useState(true)
  const [todayMoodLogged, setTodayMoodLogged] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [moodRes, recRes, predRes] = await Promise.all([
          moodService.getHistory({ days: 7 }),
          wellnessService.getRecommendations(),
          moodService.predict(),
        ])
        const moods = moodRes.data.data || []
        setMoodData(moods.slice(0, 7).reverse())
        setRecommendations(recRes.data.data?.slice(0, 4) || [])
        setPrediction(predRes.data.data)

        if (moods.length > 0) {
          const lastMood = moods[0]
          const today = new Date().toDateString()
          if (new Date(lastMood.date).toDateString() === today) {
            setTodayMoodLogged(true)
            setCurrentMood(lastMood.emotion)
          }
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const logQuickMood = async (mood) => {
    try {
      await moodService.logMood({ score: mood.score, emotion: mood.value })
      setCurrentMood(mood.value)
      setTodayMoodLogged(true)
    } catch (e) { console.error(e) }
  }

  if (loading) return <LoadingSpinner fullScreen text="Loading your wellness data..." />

  const wellness = user?.wellness || {}
  const avgMood = moodData.length > 0 ? (moodData.reduce((s, m) => s + m.score, 0) / moodData.length).toFixed(1) : '—'

  return (
    <div>
      {/* Header */}
      <motion.div className="page-header" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">
          Your Wellness Space 🌿
        </h1>
        <p className="page-subtitle">Here's how you're doing — let's make today count.</p>
      </motion.div>

      {/* Quick Mood Check */}
      {!todayMoodLogged && (
        <motion.div className="glass-card" style={{ padding: 28, marginBottom: 28 }}
          initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
          <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>How are you feeling right now? 💭</h3>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {QUICK_MOODS.map(m => (
              <motion.button key={m.value} onClick={() => logQuickMood(m)}
                whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
                style={{ background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 14, padding: '10px 20px', cursor: 'pointer', fontSize: '0.9rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '1.4rem' }}>{m.emoji}</span> {m.label}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}

      {todayMoodLogged && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          style={{ marginBottom: 28, padding: '16px 24px', background: 'rgba(86,171,47,0.1)', border: '1px solid rgba(86,171,47,0.2)', borderRadius: 14, color: '#56ab2f', fontSize: '0.9rem', fontWeight: 500 }}>
          ✅ Today's mood logged. Keep showing up for yourself!
        </motion.div>
      )}

      {/* Stats Row */}
      <div className="grid-4" style={{ marginBottom: 28 }}>
        {[
          { icon: '🔥', value: wellness.streak || 0, label: 'Day Streak', sub: `Best: ${wellness.longestStreak || 0}` },
          { icon: '⭐', value: `Lv.${wellness.level || 1}`, label: 'Current Level', sub: `${wellness.xp || 0} XP total` },
          { icon: '📈', value: avgMood, label: 'Avg Mood (7d)', sub: `${moodData.length} entries` },
          { icon: '💬', value: wellness.totalSessions || 0, label: 'AI Sessions', sub: 'conversations' },
        ].map((s, i) => (
          <motion.div key={s.label} className="glass-card stat-card" custom={i} variants={cardVariants} initial="hidden" animate="visible">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>{s.sub}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: 28 }}>
        {/* Mood Chart */}
        <motion.div className="glass-card" style={{ padding: 24 }} custom={4} variants={cardVariants} initial="hidden" animate="visible">
          <div className="flex items-center justify-between mb-4">
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>7-Day Mood Trend</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/analytics')}>View All</button>
          </div>
          {moodData.length > 0 ? (
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={moodData}>
                <Tooltip
                  contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 10, fontSize: '0.8rem' }}
                  labelFormatter={(_, payload) => payload[0]?.payload?.emotion || ''}
                  formatter={(v) => [`${v}/10`, 'Mood']}
                />
                <Line type="monotone" dataKey="score" stroke="#667eea" strokeWidth={2.5}
                  dot={{ fill: '#667eea', r: 4 }} activeDot={{ r: 6, fill: '#f093fb' }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              No mood data yet. Log your first mood! 🌱
            </div>
          )}
        </motion.div>

        {/* AI Mood Prediction */}
        <motion.div className="glass-card" style={{ padding: 24 }} custom={5} variants={cardVariants} initial="hidden" animate="visible">
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 20 }}>🔮 Tomorrow's Forecast</h3>
          {prediction ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: `linear-gradient(135deg, ${moodColors.primary}, ${moodColors.secondary})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', boxShadow: `0 0 20px ${moodColors.primary}40` }}>
                  {prediction.predictedScore >= 7 ? '😊' : prediction.predictedScore >= 5 ? '😐' : '😔'}
                </div>
                <div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: moodColors.primary }}>{prediction.predictedScore}/10</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'capitalize' }}>{prediction.predictedEmotion}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{Math.round(prediction.confidence * 100)}% confidence</div>
                </div>
              </div>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{prediction.reasoning}</p>
              {prediction.suggestion && (
                <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(102,126,234,0.08)', borderRadius: 10, fontSize: '0.8rem', color: 'var(--text-secondary)', borderLeft: '3px solid #667eea' }}>
                  💡 {prediction.suggestion}
                </div>
              )}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Log a few moods to unlock your AI prediction 🔮</p>
          )}
        </motion.div>
      </div>

      {/* Wellness Recommendations */}
      <motion.div className="glass-card" style={{ padding: 24 }} custom={6} variants={cardVariants} initial="hidden" animate="visible">
        <div className="flex items-center justify-between mb-4">
          <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>✨ Recommended for You</h3>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/habits')}>All Activities</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
          {recommendations.map((r, i) => (
            <motion.div key={r.id || i} whileHover={{ scale: 1.03 }}
              style={{ background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 14, padding: '16px 18px', cursor: 'pointer' }}
              onClick={() => navigate('/focus')}>
              <div style={{ fontSize: '1.8rem', marginBottom: 8 }}>{r.emoji}</div>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 4 }}>{r.title}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 8 }}>{r.duration}</div>
              <div style={{ fontSize: '0.72rem', display: 'inline-block', padding: '2px 8px', borderRadius: 6, background: r.urgency === 'high' ? 'rgba(246,79,89,0.1)' : 'rgba(102,126,234,0.1)', color: r.urgency === 'high' ? '#f64f59' : '#667eea' }}>
                {r.urgency} priority
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Quick Access */}
      <div className="grid-3" style={{ marginTop: 28 }}>
        {[
          { icon: '💬', title: 'Talk to Serenity', sub: 'AI companion is ready to listen', path: '/chat', color: '#667eea' },
          { icon: '📖', title: 'Write in Journal', sub: 'AI prompts + instant insights', path: '/journal', color: '#f093fb' },
          { icon: '🌿', title: 'My Mind Garden', sub: `Stage ${user?.mindGarden?.stage || 0} • ${user?.mindGarden?.plants || 0} plants`, path: '/garden', color: '#56ab2f' },
        ].map((item, i) => (
          <motion.div key={item.title} className="glass-card" style={{ padding: 24, cursor: 'pointer' }}
            custom={7 + i} variants={cardVariants} initial="hidden" animate="visible"
            whileHover={{ scale: 1.03 }} onClick={() => navigate(item.path)}>
            <div style={{ fontSize: '2rem', marginBottom: 12 }}>{item.icon}</div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: item.color, marginBottom: 4 }}>{item.title}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.sub}</div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
