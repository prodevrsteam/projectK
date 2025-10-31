import { useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'

export default function BookShipment() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    pickupAddress: { name: '', phone: '', street: '', city: '', state: '', pincode: '' },
    deliveryAddress: { name: '', phone: '', street: '', city: '', state: '', pincode: '' },
    shipmentDetails: { weight: 1, length: 10, width: 10, height: 10, productType: 'documents', numberOfItems: 1 },
    courierPartner: '',
    paymentMethod: 'prepaid'
  })
  const [rate, setRate] = useState(null)
  const [validationErrors, setValidationErrors] = useState({})

  // Check if all required fields are filled
  const areAllFieldsFilled = () => {
    const pickup = formData.pickupAddress
    const delivery = formData.deliveryAddress
    
    return (
      pickup.name?.trim() &&
      pickup.phone?.trim() &&
      pickup.street?.trim() &&
      pickup.city?.trim() &&
      pickup.state?.trim() &&
      pickup.pincode?.trim() &&
      delivery.name?.trim() &&
      delivery.phone?.trim() &&
      delivery.street?.trim() &&
      delivery.city?.trim() &&
      delivery.state?.trim() &&
      delivery.pincode?.trim() &&
      formData.courierPartner?.trim() &&
      formData.shipmentDetails.weight > 0
    )
  }

  // Check if addresses are the same
  const areAddressesSame = () => {
    const pickup = formData.pickupAddress
    const delivery = formData.deliveryAddress
    
    return (
      pickup.street?.toLowerCase().trim() === delivery.street?.toLowerCase().trim() &&
      pickup.city?.toLowerCase().trim() === delivery.city?.toLowerCase().trim() &&
      pickup.state?.toLowerCase().trim() === delivery.state?.toLowerCase().trim() &&
      pickup.pincode?.trim() === delivery.pincode?.trim()
    )
  }

  // Validate form before enabling Calculate Rate
  const validateForm = () => {
    const errors = {}
    
    // Pickup Address validation
    if (!formData.pickupAddress.name?.trim()) errors.pickupName = 'Name is required'
    if (!formData.pickupAddress.phone?.trim()) errors.pickupPhone = 'Phone is required'
    if (!formData.pickupAddress.street?.trim()) errors.pickupStreet = 'Street is required'
    if (!formData.pickupAddress.city?.trim()) errors.pickupCity = 'City is required'
    if (!formData.pickupAddress.state?.trim()) errors.pickupState = 'State is required'
    if (!formData.pickupAddress.pincode?.trim()) errors.pickupPincode = 'Pincode is required'
    
    // Delivery Address validation
    if (!formData.deliveryAddress.name?.trim()) errors.deliveryName = 'Name is required'
    if (!formData.deliveryAddress.phone?.trim()) errors.deliveryPhone = 'Phone is required'
    if (!formData.deliveryAddress.street?.trim()) errors.deliveryStreet = 'Street is required'
    if (!formData.deliveryAddress.city?.trim()) errors.deliveryCity = 'City is required'
    if (!formData.deliveryAddress.state?.trim()) errors.deliveryState = 'State is required'
    if (!formData.deliveryAddress.pincode?.trim()) errors.deliveryPincode = 'Pincode is required'
    
    // Shipment Details validation
    if (!formData.courierPartner?.trim()) errors.courierPartner = 'Courier partner is required'
    if (!formData.shipmentDetails.weight || formData.shipmentDetails.weight <= 0) errors.weight = 'Weight must be greater than 0'
    
    // Address comparison validation
    if (areAddressesSame() && formData.pickupAddress.street?.trim()) {
      errors.addressSame = 'Pickup Address and Delivery Address cannot be the same'
    }
    
    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const fetchRate = async () => {
    // Validate all fields
    if (!validateForm()) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Information',
        html: 'Please fill all required fields before calculating rate.',
        confirmButtonColor: '#2563eb'
      })
      return
    }

    // Check if addresses are the same
    if (areAddressesSame()) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Address',
        text: 'Pickup Address and Delivery Address cannot be the same. Please enter different addresses.',
        confirmButtonColor: '#2563eb'
      })
      return
    }
    try {
      const token = localStorage.getItem('token')
      const response = await axios.post(`${API_URL}/couriers/calculate-rate`, {
        pickupPincode: formData.pickupAddress.pincode,
        deliveryPincode: formData.deliveryAddress.pincode,
        weight: formData.shipmentDetails.weight,
        courierPartner: formData.courierPartner
      }, { headers: { Authorization: `Bearer ${token}` } })
      setRate(response.data)
      setValidationErrors({})
      
      Swal.fire({
        icon: 'success',
        title: 'Rate Calculated!',
        text: `Total: ₹${response.data.totalAmount}`,
        timer: 2000,
        showConfirmButton: false
      })
    } catch (e) {
      console.error('Error fetching rate:', e)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: e.response?.data?.message || 'Failed to calculate rate. Please try again.',
        confirmButtonColor: '#2563eb'
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Final validation
    if (areAddressesSame()) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Address',
        text: 'Pickup Address and Delivery Address cannot be the same. Please go back and enter different addresses.',
        confirmButtonColor: '#2563eb'
      })
      return
    }

    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      
      const shipmentDetails = {
        ...formData.shipmentDetails,
        dimensions: {
          length: formData.shipmentDetails.length || 10,
          width: formData.shipmentDetails.width || 10,
          height: formData.shipmentDetails.height || 10
        }
      }

      const orderData = {
        courierPartner: formData.courierPartner,
        pickupAddress: formData.pickupAddress,
        deliveryAddress: formData.deliveryAddress,
        shipmentDetails: shipmentDetails,
        paymentMethod: formData.paymentMethod,
        amount: {
          basePrice: rate.basePrice,
          tax: rate.tax,
          codCharges: formData.paymentMethod === 'cod' ? rate.codCharges : 0,
          totalAmount: rate.totalAmount + (formData.paymentMethod === 'cod' ? rate.codCharges : 0)
        }
      }
      
      const response = await axios.post(`${API_URL}/orders`, orderData, { 
        headers: { Authorization: `Bearer ${token}` } 
      })
      
      await Swal.fire({
        icon: 'success',
        title: 'Shipment Booked!',
        text: `Order Number: ${response.data.order.orderNumber || 'Generated'}`,
        confirmButtonColor: '#2563eb'
      })
      
      navigate('/dashboard')
    } catch (e) {
      console.error('Error creating order:', e)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: e.response?.data?.message || 'Failed to create shipment. Please try again.',
        confirmButtonColor: '#2563eb'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Book Shipment</h1>
          <Link to="/dashboard" className="text-gray-600 hover:text-gray-800">← Back to Dashboard</Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow p-8">
          <div className="mb-8">
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>1</div>
              <div className={`flex-1 h-1 mx-2 ${step >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>2</div>
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-sm text-gray-600">Address Details</span>
              <span className="text-sm text-gray-600">Review & Confirm</span>
            </div>
          </div>

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Pickup Address</h3>
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" placeholder="Name" value={formData.pickupAddress.name} onChange={(e) => setFormData({ ...formData, pickupAddress: { ...formData.pickupAddress, name: e.target.value } })} className="px-4 py-2 border rounded-lg" />
                  <input type="tel" placeholder="Phone" value={formData.pickupAddress.phone} onChange={(e) => setFormData({ ...formData, pickupAddress: { ...formData.pickupAddress, phone: e.target.value } })} className="px-4 py-2 border rounded-lg" />
                  <input type="text" placeholder="Street" value={formData.pickupAddress.street} onChange={(e) => setFormData({ ...formData, pickupAddress: { ...formData.pickupAddress, street: e.target.value } })} className="px-4 py-2 border rounded-lg col-span-2" />
                  <input type="text" placeholder="City" value={formData.pickupAddress.city} onChange={(e) => setFormData({ ...formData, pickupAddress: { ...formData.pickupAddress, city: e.target.value } })} className="px-4 py-2 border rounded-lg" />
                  <input type="text" placeholder="State" value={formData.pickupAddress.state} onChange={(e) => setFormData({ ...formData, pickupAddress: { ...formData.pickupAddress, state: e.target.value } })} className="px-4 py-2 border rounded-lg" />
                  <input type="text" placeholder="Pincode" value={formData.pickupAddress.pincode} onChange={(e) => setFormData({ ...formData, pickupAddress: { ...formData.pickupAddress, pincode: e.target.value } })} className="px-4 py-2 border rounded-lg" />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-4">Delivery Address</h3>
                {validationErrors.addressSame && (
                  <div className="mb-3 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                    ⚠️ {validationErrors.addressSame}
                  </div>
                )}
                <p className="text-sm text-gray-500 mb-3">⚠️ Delivery address must be different from pickup address</p>
                <div className="grid grid-cols-2 gap-4">
                  <input type="text" placeholder="Name" value={formData.deliveryAddress.name} onChange={(e) => setFormData({ ...formData, deliveryAddress: { ...formData.deliveryAddress, name: e.target.value } })} className="px-4 py-2 border rounded-lg" />
                  <input type="tel" placeholder="Phone" value={formData.deliveryAddress.phone} onChange={(e) => setFormData({ ...formData, deliveryAddress: { ...formData.deliveryAddress, phone: e.target.value } })} className="px-4 py-2 border rounded-lg" />
                  <input type="text" placeholder="Street" value={formData.deliveryAddress.street} onChange={(e) => setFormData({ ...formData, deliveryAddress: { ...formData.deliveryAddress, street: e.target.value } })} className="px-4 py-2 border rounded-lg col-span-2" />
                  <input type="text" placeholder="City" value={formData.deliveryAddress.city} onChange={(e) => setFormData({ ...formData, deliveryAddress: { ...formData.deliveryAddress, city: e.target.value } })} className="px-4 py-2 border rounded-lg" />
                  <input type="text" placeholder="State" value={formData.deliveryAddress.state} onChange={(e) => setFormData({ ...formData, deliveryAddress: { ...formData.deliveryAddress, state: e.target.value } })} className="px-4 py-2 border rounded-lg" />
                  <input type="text" placeholder="Pincode" value={formData.deliveryAddress.pincode} onChange={(e) => setFormData({ ...formData, deliveryAddress: { ...formData.deliveryAddress, pincode: e.target.value } })} className="px-4 py-2 border rounded-lg" />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-4">Shipment Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <select 
                    value={formData.courierPartner} 
                    onChange={(e) => setFormData({ ...formData, courierPartner: e.target.value })} 
                    className={`px-4 py-2 border rounded-lg ${validationErrors.courierPartner ? 'border-red-500' : ''}`}
                    required
                  >
                    <option value="">Select Courier *</option>
                    <option value="delhivery">Delhivery</option>
                    <option value="bluedart">BlueDart</option>
                    <option value="dtdc">DTDC</option>
                  </select>
                  <input type="number" placeholder="Weight (kg)" value={formData.shipmentDetails.weight} onChange={(e) => setFormData({ ...formData, shipmentDetails: { ...formData.shipmentDetails, weight: parseFloat(e.target.value) } })} className="px-4 py-2 border rounded-lg" />
                  <select value={formData.shipmentDetails.productType} onChange={(e) => setFormData({ ...formData, shipmentDetails: { ...formData.shipmentDetails, productType: e.target.value } })} className="px-4 py-2 border rounded-lg">
                    <option value="documents">Documents</option>
                    <option value="parcel">Parcel</option>
                    <option value="fragile">Fragile</option>
                  </select>
                  <select value={formData.paymentMethod} onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })} className="px-4 py-2 border rounded-lg">
                    <option value="prepaid">Prepaid</option>
                    <option value="cod">Cash on Delivery</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-4">
                <button 
                  onClick={fetchRate} 
                  disabled={!areAllFieldsFilled() || areAddressesSame()}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Calculate Rate
                </button>
                {rate && formData.courierPartner && (
                  <button 
                    onClick={() => setStep(2)} 
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                  >
                    Next Step
                  </button>
                )}
              </div>
              {(!areAllFieldsFilled() || areAddressesSame()) && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    {!areAllFieldsFilled() 
                      ? '⚠️ Please fill all required fields to enable Calculate Rate button.'
                      : '⚠️ Pickup Address and Delivery Address cannot be the same.'}
                  </p>
                </div>
              )}
            </div>
          )}

          {step === 2 && rate && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Review & Confirm</h3>
              <div className="bg-gray-50 p-6 rounded-lg">
                <div className="flex justify-between mb-2"><span>Base Price:</span><span>₹{rate.basePrice}</span></div>
                <div className="flex justify-between mb-2"><span>Tax (18%):</span><span>₹{rate.tax}</span></div>
                {formData.paymentMethod === 'cod' && <div className="flex justify-between mb-2"><span>COD Charges:</span><span>₹{rate.codCharges}</span></div>}
                <div className="border-t pt-2 mt-2 flex justify-between font-bold"><span>Total Amount:</span><span>₹{rate.totalAmount + (formData.paymentMethod === 'cod' ? rate.codCharges : 0)}</span></div>
              </div>
              <div className="flex justify-end gap-4">
                <button onClick={() => setStep(1)} className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300">Back</button>
                <button onClick={handleSubmit} disabled={loading} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">{loading ? 'Creating...' : 'Confirm & Book'}</button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}


