import { useState } from 'react'
import Lottie from 'lottie-react'
import deliveryAnimation from '../assest/Delivery guy.json'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'
const KYC_API_URL = 'https://apiuat.paisalo.in:4015/PDLadmin/api/IdentityVerification/Get'

export default function Home() {
  const navigate = useNavigate()
  const [isLogin, setIsLogin] = useState(true)
  const [formData, setFormData] = useState({ email: '', password: '', fullName: '', phone: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showKYC, setShowKYC] = useState(false)
  const [panNumber, setPanNumber] = useState('')
  const [kycLoading, setKycLoading] = useState(false)
  const [registeredUser, setRegisteredUser] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
        if (isLogin) {
        // Login flow
        const response = await axios.post(`${API_URL}/auth/login`, formData)
        // Save token and user
        localStorage.setItem('token', response.data.token)
        localStorage.setItem('user', JSON.stringify(response.data.user))
        // After login, require OTP verification before accessing dashboard/admin
        // Store the email to prefill the OTP page and redirect there
        localStorage.setItem('pendingVerificationEmail', response.data.user.email)
        navigate('/otp')
      } else {
        // Registration flow - first register the user
        const response = await axios.post(`${API_URL}/auth/register`, formData)
        setRegisteredUser(response.data)
        // Show KYC form after successful registration
        setShowKYC(true)
        await Swal.fire({
          icon: 'success',
          title: 'Registration Successful!',
          text: 'Please verify your KYC with your PAN number',
          confirmButtonColor: '#2563eb'
        })
      }
    } catch (err) {
      const errorMessage = err?.response?.data?.message || 'Something went wrong'
      setError(errorMessage)
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonColor: '#2563eb'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleKYCVerification = async (e) => {
    e.preventDefault()
    if (!panNumber || panNumber.trim().length === 0) {
      await Swal.fire({
        icon: 'warning',
        title: 'PAN Required',
        text: 'Please enter your PAN number',
        confirmButtonColor: '#2563eb'
      })
      return
    }

    setKycLoading(true)
    try {
      // First, get a fresh token from backend
      const tokenResponse = await axios.get(`${API_URL}/kyc/token`)
      const bearerToken = tokenResponse.data.token

      // Prepare payload for KYC API
      const kycPayload = {
        ifsc: "",
        key: "1",
        txtnumber: panNumber.toUpperCase().trim(),
        type: "pancard",
        userdob: ""
      }

      // Call KYC API directly with fresh Bearer token
      const kycResponse = await axios.post(KYC_API_URL, kycPayload, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${bearerToken}`,
          'Accept': 'application/json'
        }
      })

      // API returns: { message: "...", result: {...} }
      const apiResult = kycResponse.data?.result || kycResponse.data
      const isSuccess = apiResult?.success === true

      // If success is false, PAN number is incorrect
      if (!isSuccess) {
        const errorMessage = apiResult?.message || 'Invalid PAN Number'
        await Swal.fire({
          icon: 'error',
          title: 'Invalid PAN Number',
          html: `${errorMessage}.<br><br>Please check your PAN number and try again.`,
          confirmButtonColor: '#2563eb'
        })
        return
      }

      // Extract name from KYC response
      const panData = apiResult?.data || {}
      
      // Try to get name from different possible fields
      let kycName = panData?.name || ''
      
      // If name is not directly available, try to construct from first_name, middle_name, last_name
      if (!kycName && (panData?.first_name || panData?.last_name)) {
        const parts = [
          panData?.first_name,
          panData?.middle_name,
          panData?.last_name
        ].filter(Boolean)
        kycName = parts.join(' ').trim()
      }

      if (!kycName) {
        await Swal.fire({
          icon: 'warning',
          title: 'Name Not Found',
          text: 'Could not retrieve name from PAN verification. Please try again.',
          confirmButtonColor: '#2563eb'
        })
        return
      }

      // Compare names (both in uppercase for comparison)
      const registeredName = formData.fullName.trim().toUpperCase()
      const panCardName = kycName.trim().toUpperCase()

      // Check if names match (exact match or contains match)
      const namesMatch = panCardName === registeredName || 
                        panCardName.includes(registeredName) || 
                        registeredName.includes(panCardName) ||
                        // Handle cases where order might be different (First Last vs Last First)
                        panCardName.split(' ').sort().join(' ') === registeredName.split(' ').sort().join(' ')

      if (namesMatch) {
        // KYC verified successfully
        await Swal.fire({
          icon: 'success',
          title: 'KYC Verified!',
          html: `Your identity has been verified successfully.<br><br>PAN Name: <strong>${kycName}</strong><br>Registered Name: <strong>${formData.fullName}</strong><br><br>You can now login.`,
          confirmButtonColor: '#2563eb'
        })

        // Reset form and show login
        setShowKYC(false)
        setPanNumber('')
        setIsLogin(true)
        setFormData({ email: '', password: '', fullName: '', phone: '' })
        setRegisteredUser(null)

        await Swal.fire({
          icon: 'info',
          title: 'Registration Complete',
          text: 'Please login with your credentials',
          confirmButtonColor: '#2563eb'
        })
      } else {
        // Name mismatch
        await Swal.fire({
          icon: 'error',
          title: 'Name Mismatch',
          html: `Your name does not match with the PAN card details.<br><br><strong>PAN Card Name:</strong> ${kycName}<br><strong>Registered Name:</strong> ${formData.fullName}<br><br>Please verify your details and try again.`,
          confirmButtonColor: '#2563eb'
        })
      }
    } catch (err) {
      console.error('KYC Error:', err)
      const errorMessage = err?.response?.data?.message || err?.message || 'KYC verification failed. Please try again.'
      await Swal.fire({
        icon: 'error',
        title: 'KYC Verification Error',
        text: errorMessage,
        confirmButtonColor: '#2563eb'
      })
    } finally {
      setKycLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl p-0 md:p-2">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="relative overflow-hidden rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none bg-gradient-to-br from-indigo-50 to-blue-50 flex items-center justify-center p-6">
            <div className="w-full max-w-sm">
              <Lottie animationData={deliveryAnimation} loop autoplay />
            </div>
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-transparent to-white/10" />
          </div>

          <div className="p-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">📦 Courier System</h1>
              <p className="text-gray-600">Manage your shipments efficiently</p>
            </div>

            {!showKYC ? (
              <>
                <div className="flex gap-4 mb-6">
                  <button onClick={() => setIsLogin(true)} className={`flex-1 py-2 rounded-lg font-medium transition ${isLogin ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Login</button>
                  <button onClick={() => setIsLogin(false)} className={`flex-1 py-2 rounded-lg font-medium transition ${!isLogin ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Register</button>
                </div>

                {error && <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {!isLogin && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <input type="text" required value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Enter your full name as per PAN card" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                        <input type="tel" required value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <input type="password" required value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                  </div>
                  <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed">
                    {loading ? 'Processing...' : isLogin ? 'Login' : 'Register'}
                  </button>
                </form>

                <div className="mt-6 text-center text-sm text-gray-600">
                  <div className="flex flex-col gap-2 items-center">
                    <Link to="/track" className="text-blue-600 hover:underline">Track your shipment →</Link>
                    <Link to="/otp" className="text-sm inline-block mt-2 bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700">Verify via OTP</Link>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">KYC Verification</h2>
                  <p className="text-gray-600 mb-4">Please enter your PAN number to verify your identity</p>
                  <p className="text-sm text-gray-500">The name on your PAN card should match: <strong>{formData.fullName}</strong></p>
                </div>

                <form onSubmit={handleKYCVerification} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      PAN Number <span className="text-red-500">*</span>
                    </label>
                    <input 
                      type="text" 
                      required 
                      value={panNumber} 
                      onChange={(e) => setPanNumber(e.target.value.toUpperCase())} 
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                      placeholder="ABCDE1234F"
                      maxLength={10}
                      pattern="[A-Z]{5}[0-9]{4}[A-Z]{1}"
                    />
                    <p className="text-xs text-gray-500 mt-1">Enter 10-character PAN number</p>
                  </div>

                  <button 
                    type="submit" 
                    disabled={kycLoading} 
                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {kycLoading ? 'Verifying...' : 'Verify KYC'}
                  </button>

                  <button 
                    type="button"
                    onClick={() => {
                      setShowKYC(false)
                      setPanNumber('')
                      setIsLogin(true)
                    }}
                    className="w-full bg-gray-100 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-200 transition"
                  >
                    Skip (Login Later)
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}


