import { createContext, useContext, useState } from 'react'

const MOOD_COLORS = {
  happy:    { primary: '#ffd200', secondary: '#f7971e', bg: 'rgba(255,210,0,0.08)' },
  calm:     { primary: '#56ab2f', secondary: '#a8e063', bg: 'rgba(86,171,47,0.08)' },
  sad:      { primary: '#4facfe', secondary: '#00f2fe', bg: 'rgba(79,172,254,0.08)' },
  anxious:  { primary: '#fa709a', secondary: '#fee140', bg: 'rgba(250,112,154,0.08)' },
  stressed: { primary: '#f5af19', secondary: '#f64f59', bg: 'rgba(245,175,25,0.08)' },
  angry:    { primary: '#f64f59', secondary: '#c0392b', bg: 'rgba(246,79,89,0.08)' },
  neutral:  { primary: '#667eea', secondary: '#764ba2', bg: 'rgba(102,126,234,0.08)' },
  excited:  { primary: '#f7971e', secondary: '#ffd200', bg: 'rgba(247,151,30,0.08)' },
  tired:    { primary: '#8e9eab', secondary: '#eef2f3', bg: 'rgba(142,158,171,0.08)' },
  grateful: { primary: '#11998e', secondary: '#38ef7d', bg: 'rgba(17,153,142,0.08)' },
}

const MoodContext = createContext(null)

export const MoodProvider = ({ children }) => {
  const [currentMood, setCurrentMood] = useState('neutral')

  const moodColors = MOOD_COLORS[currentMood] || MOOD_COLORS.neutral

  return (
    <MoodContext.Provider value={{ currentMood, setCurrentMood, moodColors, MOOD_COLORS }}>
      {children}
    </MoodContext.Provider>
  )
}

export const useMood = () => useContext(MoodContext)
