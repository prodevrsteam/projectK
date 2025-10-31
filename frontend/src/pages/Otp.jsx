import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

export default function Otp() {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [stage, setStage] = useState('send') // 'send' or 'verify'
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    // If arriving after login, prefill email from pendingVerificationEmail
    const pending = localStorage.getItem('pendingVerificationEmail')
    if (pending && !email) {
      setEmail(pending)
    }
  }, [])

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'

  const sendOtp = async (e) => {
    e.preventDefault()
    setMessage(null)
    setError(null)
    setPreviewUrl(null)
    if (!email) return setError('Please enter your email')
    setLoading(true)
    try {
      const res = await axios.post(`${API_URL}/otp/send`, { email })
      const data = res?.data || {}
      if (data.previewUrl) {
        setPreviewUrl(data.previewUrl)
        setMessage('OTP sent (preview available)')
      } else {
        setMessage(data.message || 'OTP sent. Check your email.')
      }
      setStage('verify')
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const verifyOtp = async (e) => {
    e.preventDefault()
    setMessage(null)
    setError(null)
    if (!code) return setError('Please enter the OTP code')
    setLoading(true)
    try {
      await axios.post(`${API_URL}/otp/verify`, { email, code })
      setMessage('OTP verified successfully')
      setStage('done')
      // Clear pending verification entry
      localStorage.removeItem('pendingVerificationEmail')
      // Redirect user to their dashboard based on role (user stored in localStorage at login)
      const userJson = localStorage.getItem('user')
      let user = null
      try { user = JSON.parse(userJson) } catch (e) { /* ignore */ }
      if (user && user.role === 'admin') navigate('/admin')
      else navigate('/dashboard')
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to verify OTP')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-6 bg-white rounded shadow">
        <h2 className="text-2xl font-semibold mb-4">OTP Verification</h2>

        {message && <div className="mb-3 p-2 bg-green-100 text-green-800 rounded">{message}</div>}
        {previewUrl && (
          <div className="mb-3">
            <a href={previewUrl} target="_blank" rel="noreferrer" className="text-sm text-blue-600 underline">Open email preview (dev)</a>
          </div>
        )}
        {error && <div className="mb-3 p-2 bg-red-100 text-red-800 rounded">{error}</div>}

        {stage === 'send' && (
          <form onSubmit={sendOtp}>
            <label className="block mb-1 text-sm font-medium">Email</label>
            <input
              type="email"
              className="w-full border px-3 py-2 rounded mb-4"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
          </form>
        )}

        {stage === 'verify' && (
          <form onSubmit={verifyOtp}>
            <label className="block mb-1 text-sm font-medium">Email</label>
            <input
              type="email"
              className="w-full border px-3 py-2 rounded mb-3 bg-gray-50"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled
            />

            <label className="block mb-1 text-sm font-medium">OTP Code</label>
            <input
              type="text"
              className="w-full border px-3 py-2 rounded mb-4"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="6-digit code"
            />

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700"
                disabled={loading}
              >
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>
              <button
                type="button"
                className="flex-1 bg-gray-200 text-gray-800 py-2 rounded"
                onClick={() => setStage('send')}
              >
                Back
              </button>
            </div>
          </form>
        )}

        {stage === 'done' && (
          <div>
            <p className="mb-4">Your email has been verified.</p>
            <button className="w-full bg-blue-600 text-white py-2 rounded" onClick={() => { setStage('send'); setEmail(''); setCode(''); setMessage(null); }}>
              Verify another
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
