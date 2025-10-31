import { useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'

export default function Admin() {
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const user = localStorage.getItem('user')
    if (!token || !user) { navigate('/'); return }
    const userData = JSON.parse(user)
    if (userData.role !== 'admin') { navigate('/dashboard'); return }
    fetchData(token)
  }, [navigate])

  const fetchData = async (token) => {
    try {
      const [statsRes, ordersRes] = await Promise.all([
        axios.get(`${API_URL}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API_URL}/admin/orders`, { headers: { Authorization: `Bearer ${token}` } })
      ])
      setStats(statsRes.data)
      setOrders(ordersRes.data.orders)
    } catch (e) {
      console.error('Error fetching data:', e)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">👨‍💼 Admin Dashboard</h1>
          <button onClick={handleLogout} className="text-gray-600 hover:text-gray-800">Logout</button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : stats && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6"><div className="text-sm text-gray-600 mb-1">Total Orders</div><div className="text-3xl font-bold text-gray-800">{stats.totalOrders}</div></div>
              <div className="bg-white rounded-lg shadow p-6"><div className="text-sm text-gray-600 mb-1">Pending</div><div className="text-3xl font-bold text-yellow-600">{stats.pendingOrders}</div></div>
              <div className="bg-white rounded-lg shadow p-6"><div className="text-sm text-gray-600 mb-1">In Transit</div><div className="text-3xl font-bold text-blue-600">{stats.inTransitOrders}</div></div>
              <div className="bg-white rounded-lg shadow p-6"><div className="text-sm text-gray-600 mb-1">Delivered</div><div className="text-3xl font-bold text-green-600">{stats.deliveredOrders}</div></div>
              <div className="bg-white rounded-lg shadow p-6"><div className="text-sm text-gray-600 mb-1">Revenue</div><div className="text-3xl font-bold text-green-600">₹{stats.totalRevenue}</div></div>
            </div>

            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200"><h2 className="text-xl font-semibold text-gray-800">All Orders</h2></div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Courier</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {orders.map(order => (
                      <tr key={order._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{order.orderNumber}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{order.userId?.fullName || 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.courierPartner}</td>
                        <td className="px-6 py-4 whitespace-nowrap"><span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">{order.shipmentStatus}</span></td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{order.amount?.totalAmount || 0}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}


