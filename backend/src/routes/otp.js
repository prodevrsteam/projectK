const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Otp = require('../models/Otp');
const { sendMail } = require('../utils/mailer');

const OTP_EXPIRES_MINUTES = Number(process.env.OTP_EXPIRES_MINUTES || 5);

function generateCode() {
  // 6 digit numeric code
  return Math.floor(100000 + Math.random() * 900000).toString();
}

router.post('/send', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const code = generateCode();
    const expiresAt = new Date(Date.now() + OTP_EXPIRES_MINUTES * 60 * 1000);

    // Save OTP
    await Otp.create({ email, code, expiresAt });

    // Send email
    const subject = 'Your OTP Code';
    const text = `Your verification code is: ${code}. It expires in ${OTP_EXPIRES_MINUTES} minutes.`;
    const html = `<p>Your verification code is: <strong>${code}</strong></p><p>It expires in ${OTP_EXPIRES_MINUTES} minutes.</p>`;

    // Send but don't fail entirely if mailer not configured — still return success for now
    try {
      const sendResult = await sendMail({ to: email, subject, text, html });
      // If mailer returned a preview URL (Ethereal), include it in the response for dev testing
      if (sendResult && sendResult.previewUrl) {
        return res.json({ message: 'OTP sent (preview available)', previewUrl: sendResult.previewUrl });
      }
    } catch (err) {
      console.warn('Failed to send OTP email:', err.message || err);
    }

    return res.json({ message: 'OTP stored. Email send attempted (no preview available)' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/verify', async (req, res) => {
  try {
    const { email, code } = req.body;
    if (!email || !code) return res.status(400).json({ message: 'Email and code are required' });

    const now = new Date();
    const otp = await Otp.findOne({ email, code, used: false, expiresAt: { $gt: now } }).sort({ createdAt: -1 });
    if (!otp) return res.status(400).json({ message: 'Invalid or expired code' });

    otp.used = true;
    await otp.save();

    return res.json({ message: 'OTP verified' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
