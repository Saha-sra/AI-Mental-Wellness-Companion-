import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { journalService } from '../services/api'
import { useMood } from '../context/MoodContext'
import toast from 'react-hot-toast'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { format } from 'date-fns'

export default function Journal() {
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)
  const [prompt, setPrompt] = useState('')
  const [isComposing, setIsComposing] = useState(false)
  const [currentEntry, setCurrentEntry] = useState({ title: '', content: '' })
  const [viewEntry, setViewEntry] = useState(null)
  const { currentMood } = useMood()

  useEffect(() => {
    loadEntries()
    fetchActivePrompt()
  }, [])

  const loadEntries = async () => {
    try {
      setLoading(true)
      const res = await journalService.getAll()
      setEntries(res.data.data || [])
    } catch (e) {
      toast.error('Failed to load journals')
    } finally {
      setLoading(false)
    }
  }

  const fetchActivePrompt = async () => {
    try {
      const res = await journalService.getPrompt(currentMood)
      setPrompt(res.data.data.prompt)
    } catch (e) {
      console.error('Failed to fetch prompt')
    }
  }

  const handleSave = async () => {
    if (currentEntry.content.length < 10) {
      toast.error('Entry must be at least 10 characters')
      return
    }

    try {
      const res = await journalService.create({
        ...currentEntry,
        promptUsed: prompt
      })
      setEntries([res.data.data, ...entries])
      setIsComposing(false)
      setCurrentEntry({ title: '', content: '' })
      toast.success('Journal entry saved!')
      setViewEntry(res.data.data) // view immediately to see AI insights
    } catch (e) {
      toast.error('Failed to save entry')
    }
  }

  const loadFullEntry = async (id) => {
    try {
      const res = await journalService.getOne(id)
      setViewEntry(res.data.data)
    } catch (e) {
      toast.error('Failed to load entry details')
    }
  }

  if (loading) return <LoadingSpinner fullScreen />

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Mindful Journal 📖</h1>
          <p className="page-subtitle">Reflect on your thoughts. The AI will analyze your entries to provide insights.</p>
        </div>
        {!isComposing && (
          <button className="btn btn-primary" onClick={() => setIsComposing(true)}>
            + New Entry
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {isComposing && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -20 }}
            className="glass-card" style={{ padding: 24, marginBottom: 32 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>New Journal Entry</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => setIsComposing(false)}>Cancel</button>
            </div>

            {prompt && (
              <div style={{ padding: '12px 16px', background: 'rgba(102,126,234,0.1)', borderRadius: 12, marginBottom: 16, borderLeft: '3px solid #667eea' }}>
                <div style={{ fontSize: '0.75rem', color: '#667eea', fontWeight: 600, marginBottom: 4 }}>Daily Prompt ✨</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{prompt}</div>
              </div>
            )}

            <input 
              className="input-field mb-4" 
              placeholder="Title (Optional)" 
              value={currentEntry.title}
              onChange={(e) => setCurrentEntry({...currentEntry, title: e.target.value})}
            />
            
            <textarea 
              className="input-field" 
              placeholder="Write your thoughts here..." 
              value={currentEntry.content}
              onChange={(e) => setCurrentEntry({...currentEntry, content: e.target.value})}
              style={{ minHeight: 200, marginBottom: 16 }}
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                className="btn btn-primary" 
                onClick={handleSave}
                disabled={currentEntry.content.length < 10}
              >
                Save & Analyze
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid-2">
        {/* Entries List */}
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16 }}>Recent Entries</h3>
          {entries.length === 0 ? (
            <div className="glass-card p-6 text-center text-muted">
              No entries yet. Start writing! ✍️
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {entries.map(entry => (
                <motion.div 
                  key={entry._id}
                  className="glass-card"
                  style={{ 
                    padding: '16px 20px', 
                    cursor: 'pointer',
                    border: viewEntry?._id === entry._id ? '1px solid var(--primary)' : '1px solid var(--border)'
                  }}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => loadFullEntry(entry._id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <h4 style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{entry.title || 'Untitled Entry'}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {format(new Date(entry.createdAt), 'MMM d, yyyy')}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {entry.aiSummary || 'Analyzed content...'}
                  </p>
                  {entry.dominantEmotion && (
                    <div style={{ marginTop: 10 }}>
                      <span className={`emotion-badge mood-${entry.dominantEmotion}`}>
                        {entry.dominantEmotion}
                      </span>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Entry View & AI Insights */}
        <div>
          {viewEntry ? (
            <motion.div 
              className="glass-card" 
              style={{ padding: 24, position: 'sticky', top: 24 }}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: 4 }}>{viewEntry.title || 'Untitled Entry'}</h2>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 20 }}>
                {format(new Date(viewEntry.createdAt), 'MMMM d, yyyy h:mm a')}
              </div>

              <div style={{ fontSize: '0.95rem', lineHeight: 1.7, color: 'var(--text-primary)', marginBottom: 24, whiteSpace: 'pre-wrap' }}>
                {viewEntry.content}
              </div>

              {/* AI Insights Panel */}
              <div style={{ background: 'rgba(102,126,234,0.05)', border: '1px solid rgba(102,126,234,0.15)', borderRadius: 16, padding: 20 }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#667eea', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  ✨ AI Insights
                </h3>
                
                {viewEntry.aiSummary && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Summary</div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{viewEntry.aiSummary}</p>
                  </div>
                )}

                {viewEntry.patterns && viewEntry.patterns.length > 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>Detected Patterns</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {viewEntry.patterns.map((p, i) => (
                        <span key={i} style={{ fontSize: '0.8rem', background: 'var(--bg-card)', padding: '4px 10px', borderRadius: 12, border: '1px solid var(--border)' }}>
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {viewEntry.suggestedActions && viewEntry.suggestedActions.length > 0 && (
                  <div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>Suggested Actions</div>
                    <ul style={{ paddingLeft: 20, margin: 0, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                      {viewEntry.suggestedActions.map((action, i) => (
                        <li key={i} style={{ marginBottom: 4 }}>{action}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="glass-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
              Select an entry to read and view AI insights
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
