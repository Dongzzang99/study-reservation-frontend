import { Link, Outlet } from 'react-router-dom'

function MainLayout() {
  return (
    <div className="app-layout">
      <header className="app-header">
        <Link to="/">Study Reservation</Link>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}

export default MainLayout
