import { BrowserRouter, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import AdminReservationPage from './pages/admin/AdminReservationPage'
import AdminRoomPage from './pages/admin/AdminRoomPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import MyReservationsPage from './pages/MyReservationsPage'
import RoomDetailPage from './pages/RoomDetailPage'
import RoomListPage from './pages/RoomListPage'
import SignupPage from './pages/SignupPage'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/rooms" element={<RoomListPage />} />
          <Route path="/rooms/:roomId" element={<RoomDetailPage />} />
          <Route path="/my-reservations" element={<MyReservationsPage />} />
          <Route path="/admin/rooms" element={<AdminRoomPage />} />
          <Route
            path="/admin/reservations"
            element={<AdminReservationPage />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
