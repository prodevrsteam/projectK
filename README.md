# Courier Management System

A full-stack courier management application built with React (Next.js) and Node.js (Express). This system allows users to book shipments, track orders, and manage courier services efficiently.

## 📋 Features

### User Features
- ✅ User Registration & Authentication (JWT)
- ✅ Shipment Booking with Multiple Couriers
- ✅ Real-time Order Tracking
- ✅ Rate Calculation
- ✅ Prepaid & COD Payment Options
- ✅ Order History & Dashboard
- ✅ Public Tracking (without login)

### Admin Features
- ✅ Admin Dashboard with Analytics
- ✅ View All Orders
- ✅ Manage Order Status
- ✅ System Statistics
- ✅ User Management

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Axios** - API calls

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing

## 📁 Project Structure

```
├── backend/
│   ├── src/
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Auth middleware
│   │   └── server.js        # Entry point
│   ├── .env.example         # Environment variables template
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   └── app/             # Next.js app router
│   │       ├── dashboard/   # User dashboard
│   │       ├── admin/       # Admin panel
│   │       ├── track/       # Public tracking
│   │       └── page.tsx     # Landing page
│   ├── tailwind.config.js
│   └── package.json
│
└── DFD_Documentation.md     # System documentation
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (example):
```bash
PORT=5000
MONGODB_URI=mongodb://localhost:27017/courier_system
JWT_SECRET=change-me
CORS_ORIGINS=http://localhost:3000
MOCK_MODE=true
```

4. Update `.env` with your configuration:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/courier_system
JWT_SECRET=your_super_secret_jwt_key
```

5. Start MongoDB (if running locally):
```bash
# On Windows
net start MongoDB

# On Mac/Linux
sudo systemctl start mongod
```

6. Run the backend server:
```bash
npm start

# For development with auto-reload
npm install -g nodemon
npm run dev
```

Backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env.local` file:
```env
NEXT_PUBLIC_API_URL=https://courier-management-system-wuxz.onrender.com/api
```

4. Run the development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Orders
- `GET /api/orders` - Get all orders (authenticated)
- `POST /api/orders` - Create new order
- `GET /api/orders/:id` - Get order details
- `GET /api/orders/:id/tracking` - Get order tracking
- `PUT /api/orders/:id/cancel` - Cancel order

### Tracking
- `GET /api/tracking/order/:orderNumber` - Track by order number
- `GET /api/tracking/tracking/:trackingId` - Track by tracking ID

When `MOCK_MODE=true`, the following demo identifiers are available without creating any orders:
- Tracking ID: `yxzw2345`
- Order Number: `ORDDEMO123`

### Couriers
- `GET /api/couriers/available` - Get available couriers
- `POST /api/couriers/calculate-rate` - Calculate shipping rate

### Admin
- `GET /api/admin/stats` - Get dashboard statistics
- `GET /api/admin/orders` - Get all orders
- `PUT /api/admin/orders/:id` - Update order status

## 👤 Default Accounts

### User Account
Register a new account through the signup page.

### Admin Account
To create an admin account, manually update the database:
```javascript
// In MongoDB
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. After login/register, include the token in request headers:

```javascript
headers: {
  'Authorization': `Bearer ${token}`
}
```

## 🌐 Environment Variables

### Backend (.env)
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/courier_system
JWT_SECRET=your_jwt_secret_key
CORS_ORIGINS=http://localhost:3000
MOCK_MODE=true
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=https://courier-management-system-wuxz.onrender.com/api
```

## ✅ Working Pages (Frontend)

- `/` Home (Login/Register)
  - Includes Delivery Lottie animation on the left
  - On success, redirects based on role
- `/dashboard` User Dashboard (auth required)
  - Lists user orders and quick stats
- `/dashboard/book-shipment` Book Shipment (auth required)
  - Address, shipment details, mock rate calculation, order creation
- `/dashboard/track/[orderNumber]` Track a specific order (auth required)
  - Shows timeline for the user’s order
- `/track` Public Tracking (no auth)
  - Enter Tracking ID; demo value: `yxzw2345`
- `/admin` Admin Dashboard (admin only)
  - Stats and paginated orders list; status updates create tracking entries

UI/UX Enhancements included:
- 3D animated parcel background on `Track` page (React Three Fiber)
- Delivery Lottie animation on Home page

## 🚢 Deployment

### Backend Deployment (Render/Railway)
1. Push code to GitHub
2. Connect to Render/Railway
3. Set environment variables
4. Deploy

### Frontend Deployment (Vercel)
1. Push code to GitHub
2. Import to Vercel
3. Set environment variables
4. Deploy

### MongoDB
- Use MongoDB Atlas for cloud database
- Update MONGODB_URI in backend .env

## 📊 Database Schema

### User
```javascript
{
  email: String,
  password: String (hashed),
  fullName: String,
  phone: String,
  address: Object,
  role: String (user/admin),
  wallet: Number
}
```

### Order
```javascript
{
  userId: ObjectId,
  orderNumber: String,
  courierPartner: String,
  trackingId: String,
  pickupAddress: Object,
  deliveryAddress: Object,
  shipmentDetails: Object,
  shipmentStatus: String,
  paymentMethod: String,
  amount: Object
}
```

### Tracking
```javascript
{
  orderId: ObjectId,
  status: String,
  location: String,
  description: String,
  timestamp: Date
}
```

## 🎨 UI Screenshots

### Features Overview
- Clean and modern design
- Responsive layout
- Intuitive navigation
- Real-time updates

## 🔧 Development

### Adding New Features
1. Create route in `backend/src/routes/`
2. Create model in `backend/src/models/`
3. Update frontend components
4. Test API endpoints

### Code Style
- Use ES6+ features
- Follow async/await patterns
- Use proper error handling
- Add comments for complex logic

## 📚 Documentation

For detailed system architecture, refer to `DFD_Documentation.md` which includes:
- Data Flow Diagrams (Level 0, 1, 2)
- API requirements
- Tech stack recommendations
- Implementation guide

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📝 License

This project is licensed under the ISC License.

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check connection string in .env
- Verify network access

### CORS Errors
- Backend CORS is enabled for all origins
- Check if backend is running on correct port

### Authentication Errors
- Clear localStorage
- Check JWT_SECRET in backend
- Verify token format in requests

## 💡 Future Enhancements

- [ ] Integrate real courier APIs (NimbusPost, Shiprocket)
- [ ] Add payment gateway (Razorpay, Stripe)
- [ ] Implement SMS/Email notifications
- [ ] Add advanced analytics and reports
- [ ] Multi-language support
- [ ] Mobile app (React Native)
- [ ] Automated pickup scheduling
- [ ] Bulk order upload
- [ ] Export to PDF/Excel

## 📞 Support

For issues and questions:
- Create an issue on GitHub
- Email: support@example.com

---

**Made with ❤️ for efficient courier management**

