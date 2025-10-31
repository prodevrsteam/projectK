require('dotenv').config();
const mongoose = require('mongoose');

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  console.error('MONGODB_URI not set in .env');
  process.exit(1);
}

mongoose.connect(mongoUri).catch(err => {
  console.error('Mongo connect err', err);
  process.exit(1);
});

const Otp = require('../models/Otp');

async function run() {
  const email = process.argv[2] || 'test@example.com';
  const otp = await Otp.findOne({ email }).sort({ createdAt: -1 }).lean();
  if (!otp) {
    console.log('No OTP found for', email);
  } else {
    console.log('Found OTP for', email);
    console.log(JSON.stringify(otp, null, 2));
  }
  await mongoose.disconnect();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
