import { Outlet } from 'react-router-dom'
import Header from '../components/common/Header'

function MainLayout() {
  return (
    <div className="app-layout">
      <Header />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}

export default MainLayout
