import { BrowserRouter, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import AdminChatPage from './pages/admin/AdminChatPage'
import AdminReservationPage from './pages/admin/AdminReservationPage'
import AdminRoomPage from './pages/admin/AdminRoomPage'
import LoginPage from './pages/LoginPage'
import MyInfoPage from './pages/MyInfoPage'
import MyReservationsPage from './pages/MyReservationsPage'
import PaymentFailPage from './pages/PaymentFailPage'
import PaymentPage from './pages/PaymentPage'
import PaymentSuccessPage from './pages/PaymentSuccessPage'
import RoomDetailPage from './pages/RoomDetailPage'
import RoomListPage from './pages/RoomListPage'
import SignupPage from './pages/SignupPage'
import SignupWelcomePage from './pages/SignupWelcomePage'
import ProtectedRoute from './routes/ProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<RoomListPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/signup/welcome" element={<SignupWelcomePage />} />
          <Route path="/rooms" element={<RoomListPage />} />
          <Route path="/rooms/:roomId" element={<RoomDetailPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/me" element={<MyInfoPage />} />
            <Route path="/my-reservations" element={<MyReservationsPage />} />
            <Route path="/rooms/:roomId/payment" element={<PaymentPage />} />
            <Route path="/payments/success" element={<PaymentSuccessPage />} />
            <Route path="/payments/fail" element={<PaymentFailPage />} />
          </Route>
          <Route element={<ProtectedRoute requiredRole="ADMIN" />}>
            <Route path="/admin/rooms" element={<AdminRoomPage />} />
            <Route
              path="/admin/reservations"
              element={<AdminReservationPage />}
            />
            <Route path="/admin/chat" element={<AdminChatPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
