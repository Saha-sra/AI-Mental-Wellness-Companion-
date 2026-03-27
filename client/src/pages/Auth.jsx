import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function Auth() {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { login, register } = useAuth()
  const navigate = useNavigate()

  const handle = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    try {
      if (mode === 'login') {
        await login(form.email, form.password)
      } else {
        if (!form.name.trim()) { toast.error('Please enter your name'); setLoading(false); return }
        if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); setLoading(false); return }
        await register(form.name, form.email, form.password)
      }
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, position: 'relative', overflow: 'hidden' }}>
      {/* Ambient */}
      <div className="ambient-bg">
        <div className="ambient-orb" style={{ width: 500, height: 500, background: '#667eea', top: -100, left: -100 }} />
        <div className="ambient-orb" style={{ width: 400, height: 400, background: '#f093fb', bottom: -100, right: -100 }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 440 }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <motion.div
            className="float"
            style={{ fontSize: '3.5rem', marginBottom: 12, display: 'block' }}
          >🌸</motion.div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, background: 'linear-gradient(135deg,#667eea,#f093fb)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Serenity
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: 4 }}>Your AI Mental Wellness Companion</p>
        </div>

        <div className="glass-card" style={{ padding: 36 }}>
          {/* Tabs */}
          <div style={{ display: 'flex', background: 'var(--bg-base)', borderRadius: 12, padding: 4, marginBottom: 28 }}>
            {['login', 'register'].map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                style={{
                  flex: 1, padding: '10px', borderRadius: 10, border: 'none', cursor: 'pointer',
                  fontWeight: 600, fontSize: '0.875rem', fontFamily: 'Inter, sans-serif',
                  transition: 'all 0.2s',
                  background: mode === m ? 'linear-gradient(135deg,#667eea,#764ba2)' : 'transparent',
                  color: mode === m ? 'white' : 'var(--text-muted)',
                }}
              >
                {m === 'login' ? '✨ Sign In' : '🌱 Register'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <AnimatePresence mode="wait">
              {mode === 'register' && (
                <motion.div
                  key="name"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 6, display: 'block', fontWeight: 500 }}>Your Name</label>
                  <input id="auth-name" className="input-field" name="name" placeholder="e.g. Priya Sharma" value={form.name} onChange={handle} autoComplete="name" />
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 6, display: 'block', fontWeight: 500 }}>Email Address</label>
              <input id="auth-email" className="input-field" type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handle} required autoComplete="email" />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 6, display: 'block', fontWeight: 500 }}>Password</label>
              <input id="auth-password" className="input-field" type="password" name="password" placeholder="••••••••" value={form.password} onChange={handle} required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
            </div>

            <motion.button
              id="auth-submit"
              type="submit"
              className="btn btn-primary btn-full"
              style={{ marginTop: 8, padding: '14px' }}
              disabled={loading}
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%' }} />
                  {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                </span>
              ) : mode === 'login' ? 'Sign In to Serenity' : 'Begin My Journey 🌱'}
            </motion.button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} style={{ background: 'none', border: 'none', color: '#667eea', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}>
              {mode === 'login' ? 'Register here' : 'Sign in'}
            </button>
          </p>
        </div>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
          🔒 Your mental health data is private and encrypted.<br />We never share your personal information.
        </p>
      </motion.div>
    </div>
  )
}
