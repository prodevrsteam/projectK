# Quick Setup Guide

## Prerequisites
1. Install [Node.js](https://nodejs.org/) (v16 or higher)
2. Install [MongoDB](https://www.mongodb.com/try/download/community)
3. Install a code editor (VS Code recommended)

## Step-by-Step Setup

### 1. Start MongoDB

**Windows:**
```bash
net start MongoDB
```

**Mac/Linux:**
```bash
sudo systemctl start mongod
```

**Or use MongoDB Atlas (Cloud):**
- Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
- Create a free cluster
- Get your connection string

### 2. Setup Backend

```bash
# Navigate to backend folder
cd courier-backend

# Install dependencies
npm install

# Create .env file (copy from .env.example)
# Windows:
copy .env.example .env

# Mac/Linux:
cp .env.example .env

# Edit .env and set:
# - MONGODB_URI (your MongoDB connection string)
# - JWT_SECRET (any random string)

# Start backend server
npm start

# Or for development (with auto-reload):
npm install -g nodemon
npm run dev
```

Backend should run on `http://localhost:5000`

### 3. Setup Frontend

```bash
# Navigate to frontend folder
cd courier-frontend

# Install dependencies
npm install

# Create .env.local file
# Windows:
echo NEXT_PUBLIC_API_URL=https://courier-management-system-wuxz.onrender.com/api > .env.local

# Mac/Linux:
echo "NEXT_PUBLIC_API_URL=https://courier-management-system-wuxz.onrender.com/api" > .env.local

# Start frontend
npm run dev
```

Frontend should run on `http://localhost:3000`

### 4. Test the Application

1. Open browser and go to `http://localhost:3000`
2. Click "Register" to create a new account
3. Fill in the registration form
4. Login with your credentials
5. Try booking a shipment

## Common Issues

### Issue: MongoDB won't start
**Solution:** 
- Check if MongoDB service is running
- Use MongoDB Atlas (cloud) instead

### Issue: Backend can't connect to MongoDB
**Solution:**
- Verify MongoDB connection string in `.env`
- Make sure MongoDB is running
- Check firewall settings

### Issue: Frontend shows connection errors
**Solution:**
- Verify backend is running on port 5000
- Check `.env.local` has correct API URL
- Clear browser cache and localStorage

### Issue: npm install fails
**Solution:**
- Delete `node_modules` and `package-lock.json`
- Run `npm cache clean --force`
- Run `npm install` again

## Verification Checklist

- [ ] MongoDB is running
- [ ] Backend server starts without errors
- [ ] Frontend server starts without errors
- [ ] Can access `http://localhost:3000`
- [ ] Can register a new user
- [ ] Can login with credentials
- [ ] Can access dashboard
- [ ] Can book a shipment

## Next Steps

1. Create an admin account (update database directly)
2. Test the complete flow: Register → Login → Book Shipment → Track
3. Explore the admin dashboard
4. Customize the application

## Need Help?

- Check the main README.md for detailed documentation
- Review DFD_Documentation.md for system architecture
- Create an issue if you encounter problems

Happy coding! 🚀

