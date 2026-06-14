import { Outlet } from 'react-router-dom'
import AdminChatWidget from '../components/common/AdminChatWidget'
import Header from '../components/common/Header'

function MainLayout() {
  return (
    <div className="app-layout">
      <Header />
      <main className="app-main">
        <Outlet />
      </main>
      <AdminChatWidget />
    </div>
  )
}

export default MainLayout
