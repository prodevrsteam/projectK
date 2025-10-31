import { Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Track from './pages/Track.jsx'
import Dashboard from './pages/Dashboard.jsx'
import BookShipment from './pages/BookShipment.jsx'
import TrackOrder from './pages/TrackOrder.jsx'
import Admin from './pages/Admin.jsx'
import Otp from './pages/Otp.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/track" element={<Track />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/dashboard/book-shipment" element={<BookShipment />} />
      <Route path="/dashboard/track/:orderNumber" element={<TrackOrder />} />
      <Route path="/admin" element={<Admin />} />
  <Route path="/otp" element={<Otp />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )}


