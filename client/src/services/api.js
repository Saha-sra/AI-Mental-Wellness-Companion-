import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

// Attach JWT
api.interceptors.request.use(config => {
  const token = localStorage.getItem('serenity_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('serenity_token')
      window.location.href = '/auth'
    }
    return Promise.reject(err)
  }
)

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updatePreferences: (data) => api.put('/auth/preferences', data),
}

export const chatService = {
  sendMessage: (data) => api.post('/chat/message', data),
  getHistory: (params) => api.get('/chat/history', { params }),
  getConversation: (id) => api.get(`/chat/history/${id}`),
  clearHistory: () => api.delete('/chat/history'),
}

export const moodService = {
  logMood: (data) => api.post('/mood', data),
  getHistory: (params) => api.get('/mood', { params }),
  getAnalytics: (params) => api.get('/mood/analytics', { params }),
  predict: () => api.get('/mood/predict'),
  delete: (id) => api.delete(`/mood/${id}`),
}

export const journalService = {
  create: (data) => api.post('/journal', data),
  getAll: (params) => api.get('/journal', { params }),
  getOne: (id) => api.get(`/journal/${id}`),
  update: (id, data) => api.put(`/journal/${id}`, data),
  delete: (id) => api.delete(`/journal/${id}`),
  getPrompt: (mood) => api.get('/journal/prompt', { params: { mood } }),
}

export const habitsService = {
  log: (data) => api.post('/habits', data),
  getAll: (params) => api.get('/habits', { params }),
  getToday: () => api.get('/habits/today'),
}

export const wellnessService = {
  getRecommendations: () => api.get('/wellness/recommendations'),
  getGarden: () => api.get('/wellness/garden'),
  getBadges: () => api.get('/wellness/badges'),
}

export default api
