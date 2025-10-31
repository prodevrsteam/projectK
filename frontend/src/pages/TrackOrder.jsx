import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { 
  ArrowLeft, 
  Package, 
  Clock, 
  CheckCircle, 
  Truck, 
  Home, 
  XCircle, 
  MapPin 
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'

export default function TrackOrder() {
  const { orderNumber } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [tracking, setTracking] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTracking()
  }, [orderNumber])

  const fetchTracking = async () => {
    try {
      const response = await axios.get(`${API_URL}/tracking/order/${orderNumber}`)
      setOrder(response.data.order)
      setTracking(response.data.tracking)
    } catch (e) {
      console.error('Error fetching tracking:', e)
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status) => {
    const statusMap = {
      pending: { icon: Clock, color: 'bg-amber-100 text-amber-600', borderColor: 'border-amber-300' },
      confirmed: { icon: CheckCircle, color: 'bg-blue-100 text-blue-600', borderColor: 'border-blue-300' },
      picked_up: { icon: Package, color: 'bg-purple-100 text-purple-600', borderColor: 'border-purple-300' },
      in_transit: { icon: Truck, color: 'bg-indigo-100 text-indigo-600', borderColor: 'border-indigo-300' },
      out_for_delivery: { icon: Home, color: 'bg-orange-100 text-orange-600', borderColor: 'border-orange-300' },
      delivered: { icon: CheckCircle, color: 'bg-emerald-100 text-emerald-600', borderColor: 'border-emerald-300' },
      cancelled: { icon: XCircle, color: 'bg-red-100 text-red-600', borderColor: 'border-red-300' }
    }
    return statusMap[status] || { icon: Package, color: 'bg-gray-100 text-gray-600', borderColor: 'border-gray-300' }
  }

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-amber-100 text-amber-800 border-amber-300',
      confirmed: 'bg-blue-100 text-blue-800 border-blue-300',
      picked_up: 'bg-purple-100 text-purple-800 border-purple-300',
      in_transit: 'bg-indigo-100 text-indigo-800 border-indigo-300',
      out_for_delivery: 'bg-orange-100 text-orange-800 border-orange-300',
      delivered: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      cancelled: 'bg-red-100 text-red-800 border-red-300'
    }
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-300'
  }

  return (
    <div className="min-h-screen bg-gray-50 bg-animated">
      <div className="grid-overlay" />
      
      <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-700 via-indigo-600 to-sky-500 bg-clip-text text-transparent">
                Track Order
              </h1>
              <p className="text-gray-600 mt-1 text-sm">Order: {orderNumber || 'Loading...'}</p>
            </div>
            <Link 
              to="/dashboard" 
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 transition px-4 py-2 rounded-lg hover:bg-gray-100"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mb-4"></div>
            <p className="text-gray-500">Loading tracking information...</p>
          </div>
        ) : !order ? (
          <div className="bg-white/90 backdrop-blur rounded-xl border border-red-200 p-8 text-center">
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Order Not Found</h3>
            <p className="text-gray-600 mb-6">The order number you're looking for doesn't exist.</p>
            <Link 
              to="/dashboard" 
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Go to Dashboard</span>
            </Link>
          </div>
        ) : (
          <>
            {/* Order Information Card */}
            <div className="bg-white/90 backdrop-blur rounded-xl border border-gray-100 shadow-sm p-6 mb-6 hover-lift">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-lg bg-blue-50">
                  <Package className="w-6 h-6 text-blue-600" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-800">Order Information</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-1">
                  <span className="text-sm text-gray-500 font-medium">Order Number</span>
                  <div className="text-lg font-semibold text-gray-900 font-mono">{order.orderNumber}</div>
                </div>
                {order.trackingId && (
                  <div className="space-y-1">
                    <span className="text-sm text-gray-500 font-medium">Tracking ID</span>
                    <div className="text-lg font-semibold text-gray-900 font-mono">{order.trackingId}</div>
                  </div>
                )}
                <div className="space-y-1">
                  <span className="text-sm text-gray-500 font-medium">Current Status</span>
                  <div>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(order.status || order.shipmentStatus)}`}>
                      {String(order.status || order.shipmentStatus).replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Tracking Timeline */}
            <div className="bg-white/90 backdrop-blur rounded-xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-lg bg-indigo-50">
                  <Truck className="w-6 h-6 text-indigo-600" />
                </div>
                <h2 className="text-2xl font-semibold text-gray-800">Tracking Timeline</h2>
              </div>
              
              {tracking.length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No tracking updates available yet</p>
                </div>
              ) : (
                <div className="relative">
                  {/* Timeline line */}
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-200 via-indigo-200 to-emerald-200"></div>
                  
                  <div className="space-y-8">
                    {tracking.map((entry, index) => {
                      const statusInfo = getStatusIcon(entry.status)
                      const StatusIcon = statusInfo.icon
                      const isLatest = index === 0
                      
                      return (
                        <div key={index} className="relative flex gap-6 pl-4">
                          {/* Icon with animation */}
                          <div className={`relative z-10 ${isLatest ? 'animate-pulse' : ''}`}>
                            <div className={`w-12 h-12 rounded-full ${statusInfo.color} border-2 ${statusInfo.borderColor} flex items-center justify-center shadow-lg transition-all hover:scale-110`} style={{ marginLeft: '-14px' }}>
                              <StatusIcon className="w-6 h-6" />
                            </div>
                            {isLatest && (
                              <div className={`absolute inset-0 rounded-full ${statusInfo.color} animate-ping opacity-75`}></div>
                            )}
                          </div>
                          
                          {/* Content */}
                          <div className="flex-1 pb-4">
                            <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm hover:shadow-md transition">
                              <div className="flex items-center justify-between mb-3">
                                <h3 className="font-semibold text-gray-900 capitalize text-base">
                                  {String(entry.status).replace('_', ' ')}
                                </h3>
                                {isLatest && (
                                  <span className="px-2.5 py-1 text-xs font-semibold bg-blue-600 text-white rounded-full">
                                    Latest
                                  </span>
                                )}
                              </div>
                              <p className="text-gray-700 text-sm mb-3 leading-relaxed">{entry.description}</p>
                              {entry.location && (
                                <div className="flex items-center gap-2 text-gray-600 text-sm mb-3">
                                  <MapPin className="w-4 h-4 flex-shrink-0" />
                                  <span>{entry.location}</span>
                                </div>
                              )}
                              <div className="flex items-center gap-2 text-gray-500 text-xs">
                                <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                                <span className="leading-relaxed">{new Date(entry.timestamp).toLocaleString()}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  )
}


