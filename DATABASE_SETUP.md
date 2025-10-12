# FreshMart Database Setup Guide

## 🚀 Quick Start

The application now supports **automatic database setup** with SQLite fallback if PostgreSQL is not available.

### Option 1: Automatic Setup (Recommended)

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Start the application (will auto-initialize database)
npm start
```

### Option 2: Manual Database Initialization

```bash
# Initialize database manually
npm run init-db

# Then start the server
npm run server
```

## 🗄️ Database Configuration

### SQLite (Default - No Setup Required)
- **Location**: `server/database/freshmart.sqlite`
- **Automatic**: Creates database file automatically
- **Perfect for**: Development, testing, quick setup

### PostgreSQL (Optional)
To use PostgreSQL instead of SQLite:

1. **Install PostgreSQL** on your system
2. **Create database**:
   ```sql
   CREATE DATABASE freshmart_db;
   ```
3. **Update environment**:
   ```bash
   # In server/.env
   USE_POSTGRES=true
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=freshmart_db
   DB_USER=postgres
   DB_PASSWORD=your_password
   ```

## 📊 Sample Data Included

The database comes pre-loaded with:

### 👤 Demo Users
- **Admin**: `praveen@gmail.com` / `Praveen@18`
- **Customer**: `customer@demo.com` / `Customer@123`

### 🥬 Sample Products
- Fresh Tomatoes (₹40/kg)
- Organic Bananas (₹60/dozen)
- Fresh Milk (₹25/liter)
- Green Spinach (₹30/bundle)
- Red Apples (₹120/kg)

### 🎯 Banners & Content
- Homepage banners
- Content pages (About, Privacy Policy)
- FAQ sections

## 🔧 Available Scripts

```bash
npm start        # Start with auto-database setup
npm run server   # Start server only
npm run init-db  # Initialize database only
npm run dev      # Development mode with nodemon
```

## 🌐 API Endpoints

Once the server is running, these endpoints will be available:

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - Get all products
- `GET /api/products/featured` - Get featured products
- `GET /api/products/:id` - Get single product

### Cart & Wishlist
- `GET /api/cart` - Get user cart
- `POST /api/cart/add` - Add to cart
- `GET /api/wishlist` - Get user wishlist
- `POST /api/wishlist/add` - Add to wishlist

### Orders
- `GET /api/orders` - Get user orders
- `POST /api/orders` - Create new order

## 🔍 Testing the Setup

1. **Start the server**:
   ```bash
   npm start
   ```

2. **Check health endpoint**:
   ```bash
   curl http://localhost:5000/api/health
   ```

3. **Test products endpoint**:
   ```bash
   curl http://localhost:5000/api/products
   ```

4. **Test login**:
   ```bash
   curl -X POST http://localhost:5000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"customer@demo.com","password":"Customer@123"}'
   ```

## 🐛 Troubleshooting

### Database Connection Issues
- **SQLite**: Ensure `server/database/` directory exists
- **PostgreSQL**: Check if PostgreSQL service is running

### Port Conflicts
- Default port is `5000`
- Change in `.env`: `PORT=3001`

### Missing Dependencies
```bash
npm install
```

### Reset Database
```bash
# Delete SQLite database
rm server/database/freshmart.sqlite

# Reinitialize
npm run init-db
```

## 📁 Project Structure

```
server/
├── database/           # SQLite database files
├── models/            # Sequelize models
├── routes/            # API routes
├── config/            # Database configuration
├── scripts/           # Setup scripts
├── init-db.js         # Database initialization
├── start.js           # Auto-setup startup
└── server.js          # Main server file
```

## ✅ Success Indicators

When everything is working correctly, you should see:

```
🚀 Starting FreshMart Server...
✅ SQLITE connected successfully
📊 Database synchronized
👤 Created user: praveen@gmail.com
👤 Created user: customer@demo.com
🥬 Created product: Fresh Tomatoes
🥬 Created product: Organic Bananas
...
✅ Database initialization completed successfully!
🚀 Madanapalle Fresh Mart server running on port 5000
```

## 🔗 Frontend Integration

The frontend should now be able to connect to:
- **API Base URL**: `http://localhost:5000/api`
- **Health Check**: `http://localhost:5000/api/health`
- **Products**: `http://localhost:5000/api/products`

All CORS issues have been resolved for `localhost:3000`.
