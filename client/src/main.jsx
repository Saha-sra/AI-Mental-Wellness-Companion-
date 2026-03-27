import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { MoodProvider } from './context/MoodContext.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <MoodProvider>
            <App />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3500,
                style: {
                  background: 'rgba(15,15,26,0.95)',
                  color: '#f0f0f8',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '14px',
                  backdropFilter: 'blur(20px)',
                  fontSize: '0.875rem',
                },
                success: { iconTheme: { primary: '#56ab2f', secondary: '#fff' } },
                error: { iconTheme: { primary: '#f64f59', secondary: '#fff' } },
              }}
            />
          </MoodProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
)
