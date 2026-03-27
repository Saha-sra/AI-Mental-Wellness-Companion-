import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { chatService } from '../services/api'
import CrisisBanner from '../components/common/CrisisBanner'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const EMOTION_EMOJIS = {
  happy:'😊',calm:'😌',sad:'😔',anxious:'😰',
  stressed:'😤',angry:'😠',neutral:'😐',excited:'🤩',
  tired:'😴',grateful:'🙏',supportive:'💜',
}

function TypingDots() {
  return (
    <div style={{display:'flex',gap:5,alignItems:'center',padding:'4px 0'}}>
      {[0,1,2].map(i=>(
        <motion.div key={i} style={{width:7,height:7,borderRadius:'50%',background:'#667eea'}}
          animate={{y:[0,-6,0]}} transition={{duration:0.6,repeat:Infinity,delay:i*0.15}}/>
      ))}
    </div>
  )
}

export default function Chat() {
  const {user} = useAuth()
  const [messages,setMessages] = useState([{
    role:'assistant',
    content:`Hi ${user?.name?.split(' ')[0]||'there'}! 💜 I'm Serenity. How are you feeling today?`,
    emotion:{dominant:'supportive'},timestamp:new Date(),
  }])
  const [input,setInput] = useState('')
  const [loading,setLoading] = useState(false)
  const [conversationId,setConversationId] = useState(null)
  const [showCrisis,setShowCrisis] = useState(false)
  const [history,setHistory] = useState([])
  const [showHistory,setShowHistory] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:'smooth'})},[messages,loading])
  useEffect(()=>{chatService.getHistory({limit:10}).then(r=>setHistory(r.data.data||[])).catch(()=>{})},[])

  const sendMessage = async()=>{
    const text=input.trim(); if(!text||loading) return
    setInput('')
    setMessages(prev=>[...prev,{role:'user',content:text,emotion:{},timestamp:new Date()}])
    setLoading(true)
    try {
      const res = await chatService.sendMessage({message:text,conversationId})
      const {reply,emotion,isCrisis,conversationId:cid} = res.data.data
      if(isCrisis) setShowCrisis(true)
      if(cid) setConversationId(cid)
      setMessages(prev=>[
        ...prev.slice(0,-1),
        {...prev[prev.length-1],emotion},
        {role:'assistant',content:reply,emotion:{dominant:'supportive'},timestamp:new Date()}
      ])
    } catch(err){
      toast.error('Failed to send message')
      setMessages(prev=>prev.slice(0,-1))
    } finally { setLoading(false); inputRef.current?.focus() }
  }

  const handleKey=(e)=>{ if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMessage()} }

  const clearChat=async()=>{
    if(!window.confirm('Clear all chat history?')) return
    await chatService.clearHistory()
    setMessages([{role:'assistant',content:"Let's start fresh! How are you feeling? 🌱",emotion:{dominant:'supportive'},timestamp:new Date()}])
    setConversationId(null); setHistory([])
    toast.success('Chat cleared')
  }

  const loadConversation=async(id)=>{
    try {
      const res=await chatService.getConversation(id)
      setMessages(res.data.data.messages.map(m=>({...m,timestamp:new Date(m.timestamp)})))
      setConversationId(id); setShowHistory(false)
    } catch { toast.error('Failed to load') }
  }

  return (
    <div style={{display:'flex',gap:20,height:'calc(100vh - 140px)'}}>
      <AnimatePresence>
        {showHistory&&(
          <motion.div className="glass-card" initial={{opacity:0,x:-20,width:0}} animate={{opacity:1,x:0,width:260}} exit={{opacity:0,x:-20,width:0}}
            style={{padding:20,overflowY:'auto',minWidth:260,flexShrink:0}}>
            <h3 style={{fontSize:'0.875rem',fontWeight:600,marginBottom:16}}>Past Conversations</h3>
            {history.length===0 ? <p style={{color:'var(--text-muted)',fontSize:'0.8rem'}}>No history yet</p>
              : history.map(h=>(
                <motion.div key={h._id} whileHover={{x:4}} onClick={()=>loadConversation(h._id)}
                  style={{padding:'10px 12px',borderRadius:10,cursor:'pointer',marginBottom:8,background:'var(--bg-base)',border:'1px solid var(--border)'}}>
                  <div style={{fontSize:'0.8rem',fontWeight:500,marginBottom:2,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{h.title}</div>
                  <div style={{fontSize:'0.7rem',color:'var(--text-muted)'}}>{format(new Date(h.updatedAt),'MMM d, yyyy')}</div>
                </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="glass-card" style={{flex:1,display:'flex',flexDirection:'column',padding:0,overflow:'hidden'}}>
        {/* Header */}
        <div style={{padding:'20px 24px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',gap:14}}>
          <div style={{width:44,height:44,borderRadius:'50%',background:'linear-gradient(135deg,#667eea,#764ba2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.3rem',boxShadow:'0 0 20px rgba(102,126,234,0.3)'}}>🌸</div>
          <div style={{flex:1}}>
            <div style={{fontWeight:700,fontSize:'1rem'}}>Serenity</div>
            <div style={{fontSize:'0.75rem',color:'#56ab2f',display:'flex',alignItems:'center',gap:4}}>
              <span style={{width:6,height:6,borderRadius:'50%',background:'#56ab2f',display:'inline-block'}}/>
              Always here for you
            </div>
          </div>
          <div style={{display:'flex',gap:8}}>
            <button className="btn btn-ghost btn-sm" onClick={()=>setShowHistory(s=>!s)}>📋</button>
            <button className="btn btn-ghost btn-sm" style={{color:'#f64f59'}} onClick={clearChat}>🗑️</button>
          </div>
        </div>

        {showCrisis&&<div style={{padding:'16px 24px 0'}}><CrisisBanner visible={showCrisis} onDismiss={()=>setShowCrisis(false)}/></div>}

        {/* Messages */}
        <div style={{flex:1,overflowY:'auto',padding:'20px 24px',display:'flex',flexDirection:'column',gap:14}}>
          {messages.map((msg,i)=>(
            <motion.div key={i} initial={{opacity:0,y:12,scale:0.95}} animate={{opacity:1,y:0,scale:1}} transition={{duration:0.3}}
              style={{display:'flex',flexDirection:'column',alignItems:msg.role==='user'?'flex-end':'flex-start'}}>
              <div className={msg.role==='user'?'chat-bubble-user':'chat-bubble-ai'} style={{fontSize:'0.9rem',lineHeight:1.7}}>
                {msg.content}
              </div>
              <div style={{display:'flex',alignItems:'center',gap:6,marginTop:4,fontSize:'0.7rem',color:'var(--text-muted)'}}>
                {msg.emotion?.dominant&&<span>{EMOTION_EMOJIS[msg.emotion.dominant]||'💬'}</span>}
                <span>{format(new Date(msg.timestamp||Date.now()),'h:mm a')}</span>
              </div>
            </motion.div>
          ))}
          {loading&&(
            <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} style={{display:'flex',alignItems:'flex-start',gap:10}}>
              <div style={{width:32,height:32,borderRadius:'50%',background:'linear-gradient(135deg,#667eea,#764ba2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'0.9rem',flexShrink:0}}>🌸</div>
              <div className="chat-bubble-ai"><TypingDots/></div>
            </motion.div>
          )}
          <div ref={bottomRef}/>
        </div>

        {/* Input */}
        <div style={{padding:'16px 24px',borderTop:'1px solid var(--border)'}}>
          <div style={{display:'flex',gap:10,alignItems:'flex-end'}}>
            <textarea ref={inputRef} id="chat-input" className="input-field"
              placeholder="Share what's on your mind... I'm here 💜"
              value={input} onChange={e=>setInput(e.target.value)} onKeyDown={handleKey}
              rows={1} style={{resize:'none',flex:1,maxHeight:100,minHeight:48,lineHeight:1.5}}/>
            <motion.button id="chat-send" className="btn btn-primary" onClick={sendMessage}
              disabled={!input.trim()||loading} whileHover={{scale:1.05}} whileTap={{scale:0.95}}
              style={{padding:'12px 20px',flexShrink:0,alignSelf:'flex-end'}}>
              {loading?'...':'➤'}
            </motion.button>
          </div>
          <p style={{fontSize:'0.68rem',color:'var(--text-muted)',marginTop:6,textAlign:'center'}}>
            Enter to send • Shift+Enter for new line • Everything is private 🔒
          </p>
        </div>
      </div>
    </div>
  )
}
