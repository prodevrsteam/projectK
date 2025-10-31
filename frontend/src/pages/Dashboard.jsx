import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import { Package, Clock, Truck, CheckCircle } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'

export default function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    if (!token) { navigate('/'); return }
    if (userData) setUser(JSON.parse(userData))
    fetchOrders(token)
  }, [navigate])

  const fetchOrders = async (token) => {
    try {
      const response = await axios.get(`${API_URL}/orders`, { headers: { Authorization: `Bearer ${token}` } })
      setOrders(response.data)
    } catch (e) {
      console.error('Error fetching orders:', e)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      picked_up: 'bg-purple-100 text-purple-800',
      in_transit: 'bg-indigo-100 text-indigo-800',
      out_for_delivery: 'bg-orange-100 text-orange-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="min-h-screen bg-gray-50 bg-animated">
      <div className="grid-overlay" />
      <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-700 via-indigo-600 to-sky-500 bg-clip-text text-transparent">Courier Dashboard</h1>
              <p className="text-gray-600 mt-1">Welcome back{user?.fullName ? `, ${user.fullName}` : ''}. Track and manage your shipments.</p>
            </div>
            <div className="flex items-center gap-3 relative z-20">
              <Link to="/dashboard/book-shipment" className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition hover-lift relative z-10">
                <Package className="w-4 h-4" />
                <span>New Shipment</span>
              </Link>
              <button onClick={handleLogout} className="text-gray-600 hover:text-gray-800 transition relative z-10">Logout</button>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur rounded-xl border border-gray-100 p-6 hover-lift">
            <div className="flex items-center gap-3 mb-2">
              <span className="p-2.5 rounded-lg bg-blue-50 text-blue-600"><Package className="w-5 h-5" /></span>
              <span className="text-sm text-gray-500">Total Orders</span>
            </div>
            <div className="text-3xl font-bold text-gray-800">{orders.length}</div>
          </div>

          <div className="bg-white/80 backdrop-blur rounded-xl border border-gray-100 p-6 hover-lift">
            <div className="flex items-center gap-3 mb-2">
              <span className="p-2.5 rounded-lg bg-amber-50 text-amber-600"><Clock className="w-5 h-5" /></span>
              <span className="text-sm text-gray-500">Pending</span>
            </div>
            <div className="text-3xl font-bold text-amber-600">{orders.filter(o => o.shipmentStatus === 'pending').length}</div>
          </div>

          <div className="bg-white/80 backdrop-blur rounded-xl border border-gray-100 p-6 hover-lift">
            <div className="flex items-center gap-3 mb-2">
              <span className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600"><Truck className="w-5 h-5" /></span>
              <span className="text-sm text-gray-500">In Transit</span>
            </div>
            <div className="text-3xl font-bold text-blue-600">{orders.filter(o => o.shipmentStatus === 'in_transit').length}</div>
          </div>

          <div className="bg-white/80 backdrop-blur rounded-xl border border-gray-100 p-6 hover-lift">
            <div className="flex items-center gap-3 mb-2">
              <span className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600"><CheckCircle className="w-5 h-5" /></span>
              <span className="text-sm text-gray-500">Delivered</span>
            </div>
            <div className="text-3xl font-bold text-green-600">{orders.filter(o => o.shipmentStatus === 'delivered').length}</div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white/90 backdrop-blur rounded-xl border border-gray-100 overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800">Recent Orders</h2>
            <span className="text-xs text-gray-500">Updated just now</span>
          </div>
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading...</div>
          ) : orders.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No orders yet. <Link to="/dashboard/book-shipment" className="text-blue-600 hover:underline">Book your first shipment</Link></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50/80">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Courier</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">From</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">To</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.map(order => (
                    <tr key={order._id} className="hover:bg-blue-50/40 transition">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">{order.orderNumber}</div>
                        {order.trackingId && <div className="text-xs text-gray-500">TRK: {order.trackingId}</div>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">{order.courierPartner}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{order.pickupAddress.city}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{order.deliveryAddress.city}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.shipmentStatus)}`}>
                          {String(order.shipmentStatus).replace('_',' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{order.amount?.totalAmount || 0}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <Link to={`/dashboard/track/${order.orderNumber}`} className="text-blue-600 hover:text-blue-700 font-medium">Track</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}


