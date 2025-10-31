import { useState } from 'react'
import Lottie from 'lottie-react'
import deliveryAnimation from '../assest/Delivery guy.json'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'

export default function Home() {
  const navigate = useNavigate()
  const [isLogin, setIsLogin] = useState(true)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register'
      const response = await axios.post(`${API_URL}${endpoint}`, formData)
      
      // Show success message
      await Swal.fire({
        icon: 'success',
        title: isLogin ? 'Login Successful!' : 'Registration Successful!',
        text: response.data.message || 'Welcome!',
        timer: 1500,
        showConfirmButton: false
      })
      
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
      
      if (response.data.user.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/dashboard')
      }
    } catch (err) {
      let errorMessage = 'Something went wrong'
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message
        
        // Parse Mongoose validation errors to show cleaner messages
        if (errorMessage.includes('validation failed')) {
          // Handle password length validation
          if (errorMessage.includes('shorter than the minimum allowed length')) {
            const lengthMatch = errorMessage.match(/minimum allowed length \((\d+)\)/)
            const fieldMatch = errorMessage.match(/Path `(\w+)`/)
            const fieldName = fieldMatch ? fieldMatch[1] : 'Field'
            const minLength = lengthMatch ? lengthMatch[1] : 6
            errorMessage = `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} must be at least ${minLength} characters long`
          }
          // Handle other validation errors - extract the field and error detail
          else {
            const fieldMatch = errorMessage.match(/Path `(\w+)`[^:]*:\s*(.+)/)
            if (fieldMatch) {
              const [, fieldName, errorDetail] = fieldMatch
              errorMessage = `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)}: ${errorDetail.trim()}`
            }
          }
        }
      }
      
      // Show error in SweetAlert
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonColor: '#2563eb'
      })
      
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl p-0 md:p-2">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Visual side */}
          <div className="relative overflow-hidden rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none bg-gradient-to-br from-indigo-50 to-blue-50 flex items-center justify-center p-6">
            <div className="w-full max-w-sm">
              <Lottie animationData={deliveryAnimation} loop autoplay />
            </div>
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-transparent to-white/10" />
          </div>

          {/* Form side */}
          <div className="p-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                📦 Courier System
              </h1>
              <p className="text-gray-600">Manage your shipments efficiently</p>
            </div>

            <div className="flex gap-4 mb-6">
          <button
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-2 rounded-lg font-medium transition ${
              isLogin
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-2 rounded-lg font-medium transition ${
              !isLogin
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Register
          </button>
        </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Processing...' : isLogin ? 'Login' : 'Register'}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-gray-600">
              <Link to="/track" className="text-blue-600 hover:underline">
                Track your shipment →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

