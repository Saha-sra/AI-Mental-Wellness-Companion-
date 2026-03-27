import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

const FEATURES = [
  { icon: '🤖', title: 'AI Companion', desc: 'Empathetic GPT-4o powered conversations that adapt to your emotional state' },
  { icon: '📖', title: 'Smart Journal', desc: 'AI-analyzed entries with insights, pattern detection, and growth suggestions' },
  { icon: '🌡️', title: 'Mood Tracking', desc: 'Beautiful heatmaps, trend charts, and activity correlations' },
  { icon: '🌿', title: 'Mind Garden', desc: 'Watch your garden grow as you build consistent wellness habits' },
  { icon: '🎯', title: 'Focus Mode', desc: 'Guided breathing, ambient sounds, and meditation sessions' },
  { icon: '🏆', title: 'Gamification', desc: 'Earn XP, unlock badges, and level up your wellness journey' },
]

const TESTIMONIALS = [
  { name: 'Priya S.', text: 'Serenity helped me understand my anxiety patterns like never before.', mood: '😊' },
  { name: 'Arjun M.', text: 'The AI companion feels genuinely caring. It never judges, always listens.', mood: '💜' },
  { name: 'Neha R.', text: 'My Mind Garden is blooming! 30-day streak and feeling amazing.', mood: '🌸' },
]

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', overflowX: 'hidden' }}>
      {/* Ambient background */}
      <div className="ambient-bg">
        <div className="ambient-orb" style={{ width: 700, height: 700, background: '#667eea', top: -200, left: -200 }} />
        <div className="ambient-orb" style={{ width: 500, height: 500, background: '#f093fb', bottom: 0, right: -100 }} />
        <div className="ambient-orb" style={{ width: 400, height: 400, background: '#764ba2', top: '40%', left: '60%' }} />
      </div>

      {/* Header */}
      <header style={{ position: 'relative', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 48px', borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3">
          <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg,#667eea,#764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', boxShadow: '0 0 20px rgba(102,126,234,0.4)' }}>🌸</div>
          <span style={{ fontSize: '1.3rem', fontWeight: 800, background: 'linear-gradient(135deg,#667eea,#f093fb)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Serenity</span>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/auth')}>Sign In</button>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/auth')}>Get Started Free</button>
        </div>
      </header>

      {/* Hero */}
      <section style={{ position: 'relative', zIndex: 10, textAlign: 'center', padding: '100px 24px 80px' }}>
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <div style={{ display: 'inline-block', background: 'rgba(102,126,234,0.1)', border: '1px solid rgba(102,126,234,0.3)', borderRadius: 20, padding: '6px 18px', fontSize: '0.8rem', color: '#667eea', marginBottom: 24, fontWeight: 600 }}>
            ✨ Powered by GPT-4o AI
          </div>
          <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', fontWeight: 800, lineHeight: 1.15, marginBottom: 24 }}>
            Your Mind Deserves{' '}
            <span style={{ background: 'linear-gradient(135deg, #667eea, #f093fb)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', display: 'block' }}>
              A Compassionate Companion
            </span>
          </h1>
          <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto 40px', lineHeight: 1.8 }}>
            Serenity listens, understands, and grows with you. AI-powered mental wellness support that feels genuinely human — available 24/7, judgment-free.
          </p>
          <div className="flex items-center justify-center gap-3" style={{ flexWrap: 'wrap' }}>
            <motion.button
              className="btn btn-primary btn-lg"
              onClick={() => navigate('/auth')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
            >
              Begin Your Journey 🌱
            </motion.button>
            <button className="btn btn-ghost btn-lg" onClick={() => navigate('/auth')}>
              See How It Works
            </button>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6 }}
          style={{ display: 'flex', justifyContent: 'center', gap: 48, marginTop: 64, flexWrap: 'wrap' }}
        >
          {[['10K+', 'Active Users'], ['4.9★', 'Average Rating'], ['30%', 'Mood Improvement'], ['24/7', 'AI Support']].map(([val, label]) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, background: 'linear-gradient(135deg,#667eea,#f093fb)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{val}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section style={{ position: 'relative', zIndex: 10, padding: '80px 48px' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: 12 }}>Everything You Need to Thrive</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 500, margin: '0 auto' }}>A complete mental wellness ecosystem designed with empathy at its core</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24, maxWidth: 1000, margin: '0 auto' }}>
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              className="glass-card"
              style={{ padding: 28 }}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div style={{ fontSize: '2.5rem', marginBottom: 16 }}>{f.icon}</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 8 }}>{f.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.7 }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ position: 'relative', zIndex: 10, padding: '60px 48px 100px' }}>
        <h2 style={{ textAlign: 'center', fontSize: '1.8rem', fontWeight: 800, marginBottom: 40 }}>Voices of Healing</h2>
        <div style={{ display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap', maxWidth: 900, margin: '0 auto' }}>
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              className="glass-card"
              style={{ padding: 28, maxWidth: 280 }}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div style={{ fontSize: '2rem', marginBottom: 12 }}>{t.mood}</div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: 16, fontStyle: 'italic' }}>"{t.text}"</p>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#667eea' }}>— {t.name}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ position: 'relative', zIndex: 10, textAlign: 'center', padding: '60px 24px 80px' }}>
        <div className="glass-card" style={{ maxWidth: 600, margin: '0 auto', padding: 48 }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>🌸</div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 12 }}>Your Wellness Journey Starts Now</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 28 }}>Free to start. No credit card required. Just you and your AI companion.</p>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/auth')}>Create Free Account</button>
        </div>
      </section>
    </div>
  )
}
