# Madanapalle Fresh Mart

A comprehensive online grocery delivery platform built with React.js frontend and Node.js/Express backend, specifically designed for fresh vegetables, fruits, and dairy products delivery in Madanapalle.

## 🌟 Features

### Customer Features
- **Product Catalog**: Browse vegetables, fruits, dairy products with advanced filtering
- **Fresh Produce Tracking**: Real-time freshness indicators and expiry dates
- **Farm Source Information**: Know which local farm your produce comes from
- **Organic Certification**: Clear organic product labeling and certification details
- **Smart Shopping Cart**: Add, update, remove items with stock validation
- **User Authentication**: Secure registration and login system
- **Order Management**: Place orders, track delivery, view order history
- **Wishlist**: Save favorite products for later
- **Freshness Reports**: Rate and review product freshness after delivery
- **Local Delivery**: Same-day delivery across Madanapalle

### Admin Features
- **Product Management**: Add, edit, delete products with images
- **Order Management**: View and update order status
- **User Management**: Manage customer accounts and roles
- **Inventory Tracking**: Monitor stock levels and low-stock alerts
- **Analytics Dashboard**: Sales, customer, and product analytics

### Grocery-Specific Features
- **Freshness Indicators**: Visual freshness status (Fresh, Good, Use Soon)
- **Farm Partnerships**: Direct sourcing from local Madanapalle farms
- **Seasonal Products**: Special seasonal produce highlighting
- **Cold Chain Delivery**: Temperature-controlled delivery for dairy
- **Quality Guarantee**: 100% satisfaction or money-back guarantee
- **Indian Rupee Pricing**: Local currency with competitive pricing

## 🛠️ Tech Stack

### Frontend
- **React.js 18** - Modern UI library
- **React Router Dom** - Client-side routing
- **React Query** - Server state management
- **React Hook Form** - Form handling
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Smooth animations
- **Lucide React** - Beautiful icons
- **React Hot Toast** - Toast notifications
- **Axios** - HTTP client

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **PostgreSQL** - Relational database with JSONB support
- **Sequelize** - Modern ORM for PostgreSQL
- **JWT** - Authentication tokens
- **Bcrypt** - Password hashing
- **Multer** - File upload handling
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing
- **Express Rate Limit** - Rate limiting

## 📁 Project Structure

```
f2c/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   │   ├── auth/       # Authentication components
│   │   │   ├── cart/       # Shopping cart components
│   │   │   ├── common/     # Common UI components
│   │   │   ├── layout/     # Layout components
│   │   │   └── products/   # Product-related components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   │   ├── admin/      # Admin dashboard pages
│   │   │   └── auth/       # Authentication pages
│   │   ├── services/       # API services
│   │   └── utils/          # Utility functions
│   └── package.json
├── server/                 # Express backend
│   ├── middleware/         # Custom middleware
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── uploads/           # File uploads
│   ├── .env               # Environment variables
│   └── server.js          # Server entry point
└── package.json           # Root package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Quick Setup (Windows)

Run the automated setup script:
```bash
setup-postgresql.bat
```

### Manual Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd f2c
   ```

2. **Install PostgreSQL**
   - Download and install PostgreSQL from https://www.postgresql.org/download/
   - Create a database named `freshmart_db`

3. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install

   # Install server dependencies
   npm run install-server

   # Install client dependencies
   npm run install-client
   ```

4. **Environment Setup**
   
   Create a `.env` file in the `server` directory:
   ```env
   # Database Configuration
   DB_NAME=freshmart_db
   DB_USER=postgres
   DB_PASSWORD=your_password_here
   DB_HOST=localhost
   DB_PORT=5432

   # JWT Configuration
   JWT_SECRET=your_jwt_secret_key_here_change_in_production
   JWT_EXPIRE=7d

   # Server Configuration
   NODE_ENV=development
   PORT=5000
   ```

5. **Database Setup**
   
   Seed the database with sample data:
   ```bash
   cd server
   node scripts/seedDatabase.js
   ```

6. **Run the application**
   ```bash
   # Development mode (runs both client and server)
   npm run dev

   # Or run separately:
   # Server only
   npm run server

   # Client only
   npm run client
   ```

7. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Health Check: http://localhost:5000/api/health

## 📱 Demo Accounts

### Customer Account
- **Email**: demo@customer.com
- **Password**: password123

### Admin Account
- **Email**: admin@freshmart.com
- **Password**: admin123

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/change-password` - Change password

### Products
- `GET /api/products` - Get all products (with filtering)
- `GET /api/products/:id` - Get single product
- `GET /api/products/featured` - Get featured products
- `GET /api/products/categories` - Get categories
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Cart
- `GET /api/cart` - Get user cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update` - Update cart item
- `DELETE /api/cart/remove/:id` - Remove item from cart
- `DELETE /api/cart/clear` - Clear entire cart

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get single order
- `PUT /api/orders/:id/cancel` - Cancel order
- `POST /api/orders/:id/freshness-report` - Submit freshness report

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `POST /api/users/wishlist/add` - Add to wishlist
- `DELETE /api/users/wishlist/remove/:id` - Remove from wishlist
- `GET /api/users/wishlist` - Get wishlist

## 🎨 Design Features

### UI/UX
- **Modern Design**: Clean, intuitive interface inspired by Amazon and Flipkart
- **Mobile Responsive**: Fully responsive design for all devices
- **Green Theme**: Fresh, natural color scheme representing freshness
- **Smooth Animations**: Framer Motion powered transitions
- **Loading States**: Skeleton loaders and spinners for better UX
- **Toast Notifications**: Real-time feedback for user actions

### Grocery-Specific UI Elements
- **Freshness Badges**: Color-coded freshness indicators
- **Farm Information**: Farm source and distance display
- **Organic Labels**: Clear organic certification badges
- **Seasonal Markers**: Special highlighting for seasonal products
- **Unit Display**: Clear pricing per kg/liter/piece
- **Stock Alerts**: Low stock and out-of-stock indicators

## 🌱 Local Madanapalle Focus

### Features for Local Market
- **Local Farm Partnerships**: Direct sourcing from Madanapalle farms
- **Regional Products**: Focus on locally grown vegetables and fruits
- **Local Delivery**: Same-day delivery within Madanapalle city limits
- **Regional Pricing**: Competitive pricing in Indian Rupees
- **Local Contact**: Madanapalle-based customer support
- **Community Support**: Supporting local farming community

### Delivery Areas
- All areas within Madanapalle city limits
- Free delivery above ₹500
- Same-day delivery available
- Cold chain for dairy products

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt for secure password storage
- **Input Validation**: Server-side validation for all inputs
- **Rate Limiting**: API rate limiting to prevent abuse
- **CORS Protection**: Proper CORS configuration
- **Helmet Security**: Security headers with Helmet.js
- **Environment Variables**: Sensitive data in environment variables

## 📊 Performance Features

- **Code Splitting**: Lazy loading for better performance
- **Image Optimization**: Optimized product images
- **Caching**: React Query for efficient data caching
- **Pagination**: Efficient product listing with pagination
- **Debounced Search**: Optimized search functionality
- **Skeleton Loading**: Better perceived performance

## 🔄 Database Migration

This project has been migrated from MongoDB to PostgreSQL for better performance and data integrity:

### Migration Benefits
- **ACID Compliance**: Better data consistency and integrity
- **Advanced Querying**: Complex SQL operations and joins
- **Performance**: Optimized indexing and query execution
- **Scalability**: Better horizontal and vertical scaling
- **JSON Support**: JSONB for flexible schema components
- **Enterprise Features**: Backup, replication, monitoring tools

### Technical Changes
- **Models**: Converted from Mongoose to Sequelize ORM
- **Data Types**: ObjectId → UUID, Mixed → JSONB
- **Relationships**: Proper foreign key constraints
- **Queries**: Updated from MongoDB to PostgreSQL syntax

For detailed migration information, see [POSTGRESQL_MIGRATION.md](POSTGRESQL_MIGRATION.md)

## 🚀 Deployment

### Frontend Deployment
The React app can be deployed to:
- Netlify
- Vercel
- GitHub Pages
- AWS S3 + CloudFront

### Backend Deployment
The Express server can be deployed to:
- Heroku
- Railway
- DigitalOcean
- AWS EC2

### Database
- MongoDB Atlas (recommended for production)
- Local MongoDB for development

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support, email info@freshmart.com or call +91 9876543210.

## 🙏 Acknowledgments

- Local farmers of Madanapalle for fresh produce
- React and Node.js communities
- Tailwind CSS for beautiful styling
- MongoDB for robust database solution
- All contributors and testers

---

**Made with ❤️ for the people of Madanapalle**
