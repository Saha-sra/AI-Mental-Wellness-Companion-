import { createContext, useContext, useState, useEffect } from 'react'
import { authService } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('serenity_token')
    if (token) {
      authService.getMe()
        .then(res => setUser(res.data.data))
        .catch(() => localStorage.removeItem('serenity_token'))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const register = async (name, email, password) => {
    const res = await authService.register({ name, email, password })
    const { token, ...userData } = res.data.data
    localStorage.setItem('serenity_token', token)
    setUser(userData)
    toast.success(`Welcome to Serenity, ${name}! 🌱`)
    return res.data
  }

  const login = async (email, password) => {
    const res = await authService.login({ email, password })
    const { token, ...userData } = res.data.data
    localStorage.setItem('serenity_token', token)
    setUser(userData)
    toast.success(`Welcome back, ${userData.name}! 💜`)
    return res.data
  }

  const logout = () => {
    localStorage.removeItem('serenity_token')
    setUser(null)
    toast.success('See you soon! Take care 🌸')
  }

  const updateUser = (updates) => setUser(prev => ({ ...prev, ...updates }))

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
