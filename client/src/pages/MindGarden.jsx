import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { wellnessService } from '../services/api'
import LoadingSpinner from '../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

export default function MindGarden() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchGarden()
  }, [])

  const fetchGarden = async () => {
    try {
      const res = await wellnessService.getGarden()
      setData(res.data.data)
    } catch (e) {
      toast.error('Failed to load Mind Garden')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <LoadingSpinner fullScreen />

  const stage = data?.stage || 0
  const plants = data?.plants || 0
  
  // Choose visual representation based on stage
  const renderGardenVisual = () => {
    let emoji = '🌱' // Stage 0
    let size = '4rem'
    let y = [0, -10, 0]
    let colors = ['#56ab2f', '#a8e063']
    
    if (stage === 1) { emoji = '🌿'; size = '5rem'; y = [0, -15, 0] }
    if (stage === 2) { emoji = '🪴'; size = '6rem'; y = [0, -20, 0]; colors = ['#f7971e', '#ffd200'] }
    if (stage === 3) { emoji = '🌳'; size = '8rem'; y = [0, -25, 0]; colors = ['#667eea', '#764ba2'] }
    if (stage >= 4) { emoji = '🌸'; size = '10rem'; y = [0, -30, 0]; colors = ['#f093fb', '#f5576c'] }

    return (
      <div style={{ position: 'relative', height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {/* Glow effect */}
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            width: 300, height: 300,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${colors[0]} 0%, transparent 70%)`,
            zIndex: 0,
            filter: 'blur(40px)'
          }}
        />
        
        {/* Main Plant */}
        <motion.div
          animate={{ y }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ fontSize: size, zIndex: 10, position: 'relative' }}
        >
          {emoji}
        </motion.div>

        {/* Small surrounding plants if stage > 1 */}
        {stage > 1 && Array.from({ length: Math.min(plants, 10) }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 0.8, scale: 1 }}
            transition={{ delay: i * 0.2, duration: 0.5 }}
            style={{
              position: 'absolute',
              fontSize: '2rem',
              left: `calc(50% + ${Math.cos((i * 36) * Math.PI / 180) * 120}px)`,
              bottom: `calc(50% + ${Math.sin((i * 36) * Math.PI / 180) * 80 - 60}px)`,
              zIndex: 5
            }}
          >
            {['🌿', '🌱', '🌻', '🌷'][i % 4]}
          </motion.div>
        ))}
      </div>
    )
  }

  return (
    <div>
      <div className="page-header text-center">
        <h1 className="page-title">Your Mind Garden 🌿</h1>
        <p className="page-subtitle">Nurture your wellness habits to watch your garden bloom.</p>
      </div>

      <div className="glass-card mb-8" style={{ overflow: 'hidden' }}>
        {renderGardenVisual()}
        
        <div style={{ 
          background: 'var(--bg-card-hover)', 
          borderTop: '1px solid var(--border)',
          padding: '24px 32px',
          textAlign: 'center'
        }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 8, color: 'var(--primary)' }}>
            Stage {stage}: {data?.stageName || 'Seed'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto 24px' }}>
            {data?.stageDescription}
          </p>
          
          <div className="flex justify-center gap-6 items-center">
            <div className="text-center">
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>🔥 {data?.streak || 0}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Day Streak</div>
            </div>
            <div style={{ width: 1, height: 40, background: 'var(--border)' }} />
            <div className="text-center">
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>🌱 {plants}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Plants</div>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        Your garden grows with every 7-day wellness streak you achieve. Next stage at {data?.nextStageAt || (stage + 1) * 7} days.
      </div>
    </div>
  )
}
