import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Navbar from './Navbar'

export default function AppLayout() {
  return (
    <div className="app-layout">
      {/* Ambient background orbs */}
      <div className="ambient-bg">
        <div className="ambient-orb" style={{ width: 600, height: 600, background: '#667eea', top: -100, left: -100 }} />
        <div className="ambient-orb" style={{ width: 400, height: 400, background: '#764ba2', bottom: -50, right: -50 }} />
        <div className="ambient-orb" style={{ width: 300, height: 300, background: '#f093fb', top: '50%', left: '40%' }} />
      </div>

      <Sidebar />
      <div className="main-content" style={{ position: 'relative', zIndex: 1 }}>
        <Navbar />
        <Outlet />
      </div>
    </div>
  )
}
