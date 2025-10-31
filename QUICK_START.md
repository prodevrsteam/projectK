# 🚀 Quick Start Guide

## Overview

This is a complete Courier Management System with both frontend and backend. Follow these steps to get it running in minutes!

## What You Need

- ✅ Node.js installed ([Download](https://nodejs.org/))
- ✅ MongoDB running (local or Atlas cloud)
- ✅ About 10 minutes

## Step 1: Install MongoDB

### Option A: MongoDB Local
Download and install from [mongodb.com/download](https://www.mongodb.com/download-center/community)

### Option B: MongoDB Atlas (Cloud - Recommended)
1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for free
3. Create a cluster (free tier available)
4. Get your connection string

## Step 2: Setup Backend

Open terminal in `courier-backend` folder:

```bash
cd courier-backend
npm install
```
npm run dev - start the project

Create `.env` file:
```bash
# Copy the example file
cp .env.example .env

# Edit .env and add:
PORT=5000
MONGODB_URI=mongodb://localhost:27017/courier_system
# Or use MongoDB Atlas connection string
JWT_SECRET=my_super_secret_jwt_key_12345
```

Start backend:
```bash
npm start
```


✅ Backend running at `http://localhost:5000`

## Step 3: Setup Frontend

Open a **new terminal** in `courier-frontend` folder:

```bash
cd courier-frontend
npm install
```

Create `.env.local` file:
```bash
NEXT_PUBLIC_API_URL=https://courier-management-system-wuxz.onrender.com/api
```

Start frontend:
```bash
npm run dev
```

✅ Frontend running at `http://localhost:3000`

## Step 4: Test It!

1. Open browser: `http://localhost:3000`
2. Click **Register**
3. Fill in details and create account
4. You'll be redirected to Dashboard
5. Click **"New Shipment"** to book a shipment
6. Fill pickup & delivery addresses
7. Select courier and calculate rate
8. Confirm booking

## Create Admin Account

To access admin panel:

1. Register a normal account first
2. Open MongoDB (Compass or Atlas)
3. Find the user document
4. Update `role` field to `admin`
5. Login with that account - you'll see Admin Dashboard

## Troubleshooting

### Backend won't start
- Check MongoDB is running: `mongod --version`
- Verify `.env` file exists and has correct values
- Check port 5000 is not in use

### Frontend shows errors
- Make sure backend is running on port 5000
- Check `.env.local` file exists
- Clear browser cache

### Can't connect to database
- Verify MongoDB connection string in `.env`
- Check MongoDB service is started
- Try MongoDB Atlas if local doesn't work

## What's Next?

- ✅ Test booking shipments
- ✅ Try the tracking feature
- ✅ Explore admin dashboard
- ✅ Read DFD_Documentation.md for architecture details
- ✅ Check README.md for full documentation

## Need Help?

1. Check SETUP.md for detailed instructions
2. Read README.md for complete documentation
3. Review DFD_Documentation.md for system design

---

**That's it! You're ready to manage courier shipments! 📦**

