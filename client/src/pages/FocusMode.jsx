import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { habitsService } from '../services/api'
import toast from 'react-hot-toast'

export default function FocusMode() {
  const [isActive, setIsActive] = useState(false)
  const [timeLeft, setTimeLeft] = useState(300) // 5 mins default
  const [selectedDuration, setSelectedDuration] = useState(5)
  const [mode, setMode] = useState('breathe') // breathe | focus

  useEffect(() => {
    let interval = null
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(prev => prev - 1), 1000)
    } else if (isActive && timeLeft === 0) {
      handleComplete()
    }
    return () => clearInterval(interval)
  }, [isActive, timeLeft])

  const startSession = (mins) => {
    setSelectedDuration(mins)
    setTimeLeft(mins * 60)
    setIsActive(true)
  }

  const handleComplete = async () => {
    setIsActive(false)
    toast.success('Session completed! Well done. 🌿')
    try {
      await habitsService.log({
        habit: mode === 'breathe' ? 'deep-breathing' : 'meditation',
        completed: true,
        duration: selectedDuration
      })
    } catch (e) {
      console.error('Failed to log habit')
    }
  }

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <AnimatePresence mode="wait">
        {!isActive ? (
          <motion.div 
            key="setup"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="glass-card" style={{ padding: 48, maxWidth: 500, width: '100%', textAlign: 'center' }}
          >
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>🎯</div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 8 }}>Find Your Center</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>Choose a session to clear your mind and reset.</p>

            <div style={{ display: 'flex', background: 'var(--bg-base)', borderRadius: 12, padding: 4, marginBottom: 32 }}>
              {['breathe', 'focus'].map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  style={{
                    flex: 1, padding: '12px', borderRadius: 10, border: 'none', cursor: 'pointer',
                    fontWeight: 600, fontSize: '0.9rem', transition: 'all 0.2s', textTransform: 'capitalize',
                    background: mode === m ? 'linear-gradient(135deg,#667eea,#764ba2)' : 'transparent',
                    color: mode === m ? 'white' : 'var(--text-muted)',
                  }}
                >
                  {m === 'breathe' ? '🌬️ Box Breathing' : '🧘 Deep Focus'}
                </button>
              ))}
            </div>

            <h3 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Duration</h3>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              {[1, 5, 10, 20].map(mins => (
                <button
                  key={mins}
                  className={`btn ${selectedDuration === mins ? 'btn-primary' : 'btn-ghost'}`}
                  style={{ minWidth: 60 }}
                  onClick={() => startSession(mins)}
                >
                  {mins}m
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="active"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-col items-center justify-center w-full"
            style={{ height: '100%' }}
          >
            {/* Visualizer */}
            <div style={{ position: 'relative', width: 280, height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 48 }}>
              {mode === 'breathe' ? (
                <>
                  <motion.div 
                    animate={{ scale: [1, 1.8, 1], borderRadius: ['50%', '30%', '50%'] }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ position: 'absolute', inset: 0, border: '2px solid rgba(102,126,234,0.3)', borderRadius: '50%' }}
                  />
                  <motion.div 
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ position: 'absolute', width: 140, height: 140, background: 'rgba(102,126,234,0.1)', borderRadius: '50%', filter: 'blur(10px)' }}
                  />
                  <motion.div 
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ fontSize: '2rem', fontWeight: 600, color: '#667eea', zIndex: 10, background: 'var(--bg-base)', width: 100, height: 100, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 30px rgba(102,126,234,0.2)' }}
                  >
                    Breathe
                  </motion.div>
                </>
              ) : (
                <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                  <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                    <circle cx="50" cy="50" r="45" fill="none" stroke="var(--border)" strokeWidth="2" />
                    <motion.circle 
                      cx="50" cy="50" r="45" fill="none" stroke="var(--primary)" strokeWidth="4"
                      strokeDasharray={283}
                      strokeDashoffset={283 - (283 * (timeLeft / (selectedDuration * 60)))}
                      transition={{ duration: 1, ease: 'linear' }}
                      style={{ strokeLinecap: 'round' }}
                    />
                  </svg>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', color: 'var(--primary)' }}>
                    🧘
                  </div>
                </div>
              )}
            </div>

            <div style={{ fontSize: '4rem', fontWeight: 200, fontFamily: 'monospace', marginBottom: 32 }}>
              {formatTime(timeLeft)}
            </div>

            <button className="btn btn-ghost" onClick={() => setIsActive(false)}>End Session Early</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
