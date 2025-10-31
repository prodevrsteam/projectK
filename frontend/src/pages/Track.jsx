import { useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import ParcelBackground from '../components/ParcelBackground.jsx'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'

export default function Track() {
  const [trackingId, setTrackingId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [trackingData, setTrackingData] = useState(null)

  const handleTrack = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await axios.get(`${API_URL}/tracking/tracking/${trackingId}`)
      setTrackingData(response.data)
    } catch (err) {
      setError(err?.response?.data?.message || 'Tracking ID not found')
      setTrackingData(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden">
      <ParcelBackground />
      <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl w-full max-w-2xl p-8 relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">📦 Track Your Shipment</h1>
          <p className="text-gray-600">Enter your tracking ID to view status</p>
        </div>

        <form onSubmit={handleTrack} className="mb-8">
          <div className="flex gap-2">
            <input type="text" value={trackingId} onChange={(e) => setTrackingId(e.target.value)} placeholder="Enter Tracking ID" className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" required />
            <button type="submit" disabled={loading} className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50">{loading ? 'Tracking...' : 'Track'}</button>
          </div>
        </form>

        {error && <div className="mb-4 p-4 bg-red-50 text-red-600 rounded-lg">{error}</div>}

        {trackingData && (
          <div className="bg-gray-50 rounded-lg p-6">
            <h2 className="text-lg font-semibold mb-4">Tracking Information</h2>
            <div className="grid grid-cols-2 gap-4 text-sm mb-4">
              <div>
                <span className="text-gray-600">Order Number:</span>
                <div className="font-medium">{trackingData.order.orderNumber}</div>
              </div>
              <div>
                <span className="text-gray-600">Status:</span>
                <div className="font-medium">{trackingData.order.status}</div>
              </div>
            </div>
            {trackingData.tracking.length > 0 && (
              <div className="mt-6">
                <h3 className="font-semibold mb-3">Timeline</h3>
                <div className="space-y-3">
                  {trackingData.tracking.map((entry, index) => (
                    <div key={index} className="flex items-start gap-3 text-sm">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <div className="font-medium">{entry.status}</div>
                        <div className="text-gray-600">{entry.description}</div>
                        <div className="text-gray-400 text-xs mt-1">{new Date(entry.timestamp).toLocaleString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 text-center">
          <Link to="/" className="text-blue-600 hover:underline">← Back to Home</Link>
        </div>
      </div>
    </div>
  )
}


