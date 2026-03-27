import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { moodService } from '../services/api'
import { useMood } from '../context/MoodContext'
import toast from 'react-hot-toast'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts'
import { format, subDays, eachDayOfInterval } from 'date-fns'

const MOOD_OPTIONS = [
  { emoji: '😊', label: 'Happy', value: 'happy', score: 8 },
  { emoji: '😌', label: 'Calm', value: 'calm', score: 7 },
  { emoji: '🤩', label: 'Excited', value: 'excited', score: 9 },
  { emoji: '🙏', label: 'Grateful', value: 'grateful', score: 8 },
  { emoji: '😐', label: 'Neutral', value: 'neutral', score: 5 },
  { emoji: '😴', label: 'Tired', value: 'tired', score: 4 },
  { emoji: '😔', label: 'Sad', value: 'sad', score: 3 },
  { emoji: '😰', label: 'Anxious', value: 'anxious', score: 4 },
  { emoji: '😤', label: 'Stressed', value: 'stressed', score: 3 },
  { emoji: '😠', label: 'Angry', value: 'angry', score: 2 },
]

export default function MoodTracker() {
  const [loading, setLoading] = useState(true)
  const [analytics, setAnalytics] = useState(null)
  const [isLogging, setIsLogging] = useState(false)
  const [moodForm, setMoodForm] = useState({ score: 5, emotion: 'neutral', notes: '' })
  const { setCurrentMood } = useMood()

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const res = await moodService.getAnalytics({ period: 'month' })
      setAnalytics(res.data.data)
    } catch (e) {
      toast.error('Failed to load mood analytics')
    } finally {
      setLoading(false)
    }
  }

  const handleLogMood = async () => {
    try {
      if (!moodForm.emotion) {
        toast.error('Please select an emotion')
        return
      }
      await moodService.logMood(moodForm)
      toast.success('Mood logged successfully')
      setCurrentMood(moodForm.emotion)
      setIsLogging(false)
      fetchAnalytics() // Refresh data
    } catch (e) {
      toast.error('Failed to log mood')
    }
  }

  const selectMood = (mood) => {
    setMoodForm(prev => ({ ...prev, emotion: mood.value, score: mood.score }))
  }

  if (loading && !analytics) return <LoadingSpinner fullScreen />

  // Process data for charts
  const trendData = analytics?.trend?.map(d => ({
    ...d,
    displayDate: format(new Date(d.date), 'MMM d')
  })) || []

  // Create heatmap data (last 30 days)
  const last30Days = eachDayOfInterval({
    start: subDays(new Date(), 29),
    end: new Date()
  })

  // Group trend data by date string for easier lookup
  const moodByDate = trendData.reduce((acc, mood) => {
    const dateStr = format(new Date(mood.date), 'yyyy-MM-dd')
    // Keep highest score if multiple entries
    if (!acc[dateStr] || acc[dateStr].score < mood.score) {
      acc[dateStr] = mood
    }
    return acc
  }, {})

  const getHeatmapColor = (score) => {
    if (!score) return 'var(--bg-glass)'
    if (score >= 8) return 'rgba(86,171,47,0.8)' // Green
    if (score >= 6) return 'rgba(255,210,0,0.8)' // Yellow
    if (score >= 4) return 'rgba(168,168,179,0.8)' // Gray
    return 'rgba(246,79,89,0.8)' // Red
  }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Mood Tracker 🌡️</h1>
          <p className="page-subtitle">Track your emotional patterns and discover what influences your mood.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsLogging(!isLogging)}>
          {isLogging ? 'View Analytics' : 'Log Mood Now'}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {isLogging ? (
          <motion.div
            key="logging"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="glass-card" style={{ padding: 32, maxWidth: 600, margin: '0 auto' }}
          >
            <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 24, textAlign: 'center' }}>How are you feeling?</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 32 }}>
              {MOOD_OPTIONS.map(mood => (
                <div 
                  key={mood.value}
                  onClick={() => selectMood(mood)}
                  style={{ 
                    display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer',
                    padding: '12px 8px', borderRadius: 16,
                    background: moodForm.emotion === mood.value ? 'rgba(102,126,234,0.15)' : 'transparent',
                    border: moodForm.emotion === mood.value ? '2px solid var(--primary)' : '2px solid transparent',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ fontSize: '2rem', marginBottom: 4 }}>{mood.emoji}</div>
                  <div style={{ fontSize: '0.75rem', fontWeight: moodForm.emotion === mood.value ? 600 : 400 }}>{mood.label}</div>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 8 }}>Intensity Score: {moodForm.score}/10</label>
              <input 
                type="range" 
                min="1" max="10" 
                value={moodForm.score} 
                onChange={e => setMoodForm({...moodForm, score: Number(e.target.value)})}
                style={{ width: '100%', accentColor: 'var(--primary)' }}
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 8 }}>Notes (Optional)</label>
              <textarea 
                className="input-field" 
                placeholder="Why do you feel this way?" 
                value={moodForm.notes}
                onChange={e => setMoodForm({...moodForm, notes: e.target.value})}
                style={{ minHeight: 100 }}
              />
            </div>

            <button className="btn btn-primary btn-full" onClick={handleLogMood}>
              Save Mood
            </button>
          </motion.div>
        ) : (
          <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            
            {/* Summary Stats */}
            <div className="grid-3 mb-6">
              <div className="glass-card stat-card">
                <div className="stat-value" style={{ fontSize: '2.5rem' }}>{analytics?.avgScore || 0}</div>
                <div className="stat-label">Average Score (30d)</div>
              </div>
              <div className="glass-card stat-card">
                <div className="stat-value" style={{ fontSize: '2.5rem' }}>{analytics?.totalLogs || 0}</div>
                <div className="stat-label">Total Logs (30d)</div>
              </div>
              <div className="glass-card stat-card">
                <div className="stat-value" style={{ fontSize: '1.5rem', lineHeight: 1.8 }}>
                  {analytics?.emotionCounts ? Object.keys(analytics.emotionCounts).reduce((a, b) => analytics.emotionCounts[a] > analytics.emotionCounts[b] ? a : b) : 'Neutral'}
                </div>
                <div className="stat-label">Most Frequent Emotion</div>
              </div>
            </div>

            {/* Line Chart */}
            <div className="glass-card mb-6" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 24 }}>Mood Trend</h3>
              <div style={{ height: 300, width: '100%' }}>
                {trendData.length > 0 ? (
                  <ResponsiveContainer>
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="displayDate" stroke="var(--text-muted)" fontSize={12} tickMargin={10} />
                      <YAxis domain={[1, 10]} stroke="var(--text-muted)" fontSize={12} tickCount={10} />
                      <Tooltip 
                        contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 10 }}
                        formatter={(value, name, props) => [`Score: ${value}`, `Emotion: ${props.payload.emotion}`]}
                      />
                      <Line type="monotone" dataKey="score" stroke="var(--primary)" strokeWidth={3} dot={{ r: 4, fill: 'var(--primary)' }} activeDot={{ r: 8 }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex justify-center items-center h-full text-muted">No mood data to display. Log a mood to see trends.</div>
                )}
              </div>
            </div>

            {/* Heatmap */}
            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16 }}>30-Day Activity Heatmap</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {last30Days.map((date, i) => {
                  const dateStr = format(date, 'yyyy-MM-dd')
                  const mood = moodByDate[dateStr]
                  return (
                    <div 
                      key={i} 
                      title={`${format(date, 'MMM d')}: ${mood ? `${mood.emotion} (${mood.score}/10)` : 'No data'}`}
                      style={{ 
                        width: 24, 
                        height: 24, 
                        borderRadius: 4, 
                        background: getHeatmapColor(mood?.score),
                        cursor: 'help'
                      }}
                    />
                  )
                })}
              </div>
              <div style={{ display: 'flex', gap: 16, marginTop: 16, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <span>Low</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[2, 4, 6, 8].map(score => (
                    <div key={score} style={{ width: 16, height: 16, borderRadius: 2, background: getHeatmapColor(score) }} />
                  ))}
                </div>
                <span>High</span>
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
