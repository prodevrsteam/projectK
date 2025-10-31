const express = require('express');
const axios = require('axios');
const router = express.Router();

const KYC_API_URL = 'https://apiuat.paisalo.in:4015/PDLadmin/api/IdentityVerification/Get';

// JWT Bearer token for KYC API authentication
const KYC_BEARER_TOKEN = process.env.KYC_BEARER_TOKEN || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJJZCI6IjE1OSIsImh0dHA6Ly9zY2hlbWFzLnhtbHNvYXAub3JnL3dzLzIwMDUvMDUvaWRlbnRpdHkvY2xhaW1zL25hbWUiOiJTQVRJU0ggTUFVUllBIiwiaHR0cDovL3NjaGVtYXMueG1sc29hcC5vcmcvd3MvMjAwNS8wNS9pZGVudGl0eS9jbGFpbXMvZW1haWxhZGRyZXNzIjoiZG90bmV0ZGV2MUBwYWlzYWxvLmluIiwiaHR0cDovL3NjaGVtYXMueG1sc29hcC5vcmcvd3MvMjAwNS8wNS9pZGVudGl0eS9jbGFpbXMvbmFtZWlkZW50aWZpZXIiOiIxNTkiLCJDcmVhdG9yIjoiQWdyYSIsIkVtcENvZGUiOiJQRExBMDAwMTAxIiwidG9rZW5WZXJzaW9uIjoiMSIsImh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vd3MvMjAwOC8wNi9pZGVudGl0eS9jbGFpbXMvZXhwaXJhdGlvbiI6Ik5vdiBTYXQgMDEgMjAyNSAwNjoyMzowNCBBTSIsIm5iZiI6MTc2MTg5MTc4NCwiZXhwIjoxNzYxODk4OTg0LCJpc3MiOiJodHRwczovL2xvY2FsaG9zdDo3MTg4IiwiYXVkIjoiaHR0cHM6Ly9sb2NhbGhvc3Q6NzE4OCJ9.TNVF09mG2tqlpbppiXRkS-1EJ0JR0XKAbwZUcoaUniE';

// KYC Verification endpoint
router.post('/verify', async (req, res) => {
  try {
    const { panNumber } = req.body;

    if (!panNumber || panNumber.trim().length === 0) {
      return res.status(400).json({ 
        message: 'PAN number is required',
        success: false 
      });
    }

    // Prepare payload for KYC API
    const kycPayload = {
      ifsc: "",
      key: "1",
      txtnumber: panNumber.toUpperCase().trim(),
      type: "pancard",
      userdob: ""
    };

    // Call KYC API with Bearer token
    const response = await axios.post(KYC_API_URL, kycPayload, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${KYC_BEARER_TOKEN}`,
        'Accept': 'application/json'
      },
      timeout: 30000 // 30 seconds timeout
    });

    // Return the response from KYC API
    res.json({
      success: true,
      data: response.data,
      message: 'KYC verification completed'
    });

  } catch (error) {
    console.error('KYC Verification Error:', error.response?.data || error.message);
    
    // Handle different error scenarios
    if (error.response) {
      // API responded with error status
      return res.status(error.response.status).json({
        success: false,
        message: error.response.data?.message || 'KYC verification failed',
        error: error.response.data
      });
    } else if (error.request) {
      // Request made but no response received
      return res.status(503).json({
        success: false,
        message: 'KYC service is currently unavailable. Please try again later.'
      });
    } else {
      // Something else happened
      return res.status(500).json({
        success: false,
        message: error.message || 'Internal server error'
      });
    }
  }
});

module.exports = router;

