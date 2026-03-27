import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { moodService } from '../services/api'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as PieTooltip, Legend } from 'recharts'
import toast from 'react-hot-toast'

export default function Analytics() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)
  const [period, setPeriod] = useState('month')

  useEffect(() => {
    fetchData()
  }, [period])

  const fetchData = async () => {
    try {
      setLoading(true)
      const res = await moodService.getAnalytics({ period })
      setData(res.data.data)
    } catch (e) {
      toast.error('Failed to load deep analytics')
    } finally {
      setLoading(false)
    }
  }

  if (loading && !data) return <LoadingSpinner fullScreen />

  // Format Emotion Data for Pie Chart
  const COLORS = ['#ffd200', '#56ab2f', '#4facfe', '#fa709a', '#f5af19', '#f64f59', '#a8a8b3']
  let pieData = []
  if (data?.emotionCounts) {
    pieData = Object.entries(data.emotionCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Deep Analytics 📊</h1>
          <p className="page-subtitle">Understand your patterns and correlations.</p>
        </div>
        <select 
          className="input-field" 
          value={period} 
          onChange={e => setPeriod(e.target.value)}
          style={{ width: 140 }}
        >
          <option value="week">Past 7 Days</option>
          <option value="month">Past 30 Days</option>
          <option value="year">Past Year</option>
        </select>
      </div>

      <div className="grid-2 mb-6">
        {/* Emotion Distribution */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 24 }}>Emotion Distribution</h3>
          {pieData.length > 0 ? (
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%" cy="45%"
                    innerRadius={60} outerRadius={80}
                    paddingAngle={5} dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <PieTooltip 
                    contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 10 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex justify-center items-center h-full text-muted">Not enough data to calculate distribution.</div>
          )}
        </motion.div>

        {/* Activity Correlation */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16 }}>Activity Impact on Mood</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 24 }}>Activities correlated with higher mood scores</p>
          
          {data?.activityCorrelation && data.activityCorrelation.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {data.activityCorrelation.slice(0, 5).map((item, i) => (
                <div key={item.activity}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.85rem' }}>
                    <span style={{ textTransform: 'capitalize' }}>{item.activity}</span>
                    <span style={{ fontWeight: 600 }}>Avg Score: {item.avgMood}</span>
                  </div>
                  <div className="progress-bar">
                    <motion.div 
                      className="progress-fill" 
                      initial={{ width: 0 }}
                      animate={{ width: `${(item.avgMood / 10) * 100}%` }}
                      style={{ background: item.avgMood >= 7 ? 'linear-gradient(90deg, #56ab2f, #a8e063)' : item.avgMood >= 4 ? 'linear-gradient(90deg, #f7971e, #ffd200)' : 'linear-gradient(90deg, #f64f59, #c0392b)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex justify-center items-center h-full text-muted">Track activities to see correlations.</div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
