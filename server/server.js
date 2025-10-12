// @ts-nocheck - Disable TypeScript checking for this file
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const morgan = require('morgan');
const rfs = require('rotating-file-stream');

// Load environment variables
dotenv.config();
// __dirname is already available in CommonJS

// Database connection
const { connectDB, sequelize } = require('./config/database');

// Import models
const { User, Banner, Product } = require('./models');

const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const wishlistRoutes = require('./routes/wishlist');
const orderRoutes = require('./routes/orders');
const userRoutes = require('./routes/users');
const uploadRoutes = require('./routes/upload');
const systemRoutes = require('./routes/admin/system');
const adminUsersRoutes = require('./routes/admin/users');
const bannerRoutes = require('./routes/banners');
const contentRoutes = require('./routes/content');
const comboRoutes = require('./routes/combos');
const offerRoutes = require('./routes/offers');

const app = express();

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Logging middleware

// Create a rotating write stream
const accessLogStream = rfs.createStream('access.log', {
  interval: '1d', // rotate daily
  path: logsDir
});

// Setup request logging
app.use(morgan('combined', { stream: accessLogStream }));
app.use(morgan('dev')); // Log to console in development

// Trust proxy for rate limiting (required for express-rate-limit)
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable CSP for development
  crossOriginEmbedderPolicy: false
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  trustProxy: true // Trust the proxy
});
app.use(limiter);

// CORS configuration
const allowedOrigins = process.env.NODE_ENV === 'production'
  ? (process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : ['https://your-domain.com'])
  : ['http://localhost:3000', 'http://127.0.0.1:3000'];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    // Allow requests from these origins (exact match)
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files from uploads directory
app.use('/uploads', express.static('uploads'));

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  const clientBuildPath = path.join(__dirname, '../client/build');
  
  // Ensure the path exists before using it
  if (fs.existsSync(clientBuildPath)) {
    // Set static folder
    app.use(express.static(clientBuildPath));
    
    // Handle React routing, return all requests to React app
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(clientBuildPath, 'index.html'));
    });
  } else {
    console.warn('Production build not found. Run `npm run build` in the client directory.');
  }
}

// PostgreSQL connection
connectDB();

// Sync database tables (development only)
// In production, we use the migration script to set up data
if (process.env.NODE_ENV !== 'production') {
  sequelize.sync({ force: true }).then(async () => {
    console.log('✅ Database tables synced successfully');
    await ensureDemoUsers();
  }).catch((err) => {
    console.error('❌ Database sync failed:', err);
  });
}

// Create demo users if missing (development only)
async function ensureDemoUsers() {
  try {
    console.log('ensureDemoUsers called');
    if (process.env.NODE_ENV === 'production') return;

    console.log('Starting demo users creation');
    const demoUsers = [
      {
        name: 'Praveen Admin',
        email: 'praveen@gmail.com',
        password: 'Praveen@18',
        phone: '9876543213',
        defaultAddress: { street: '123 Admin Street', area: 'Admin Area', city: 'Madanapalle', state: 'Andhra Pradesh', pincode: '517325' },
        role: 'admin',
        isVerified: true
      },
      {
        name: 'Mahesh Admin',
        email: 'mahesh@gmail.com',
        password: 'Mahesh@123',
        phone: '9876543201',
        defaultAddress: { street: '124 Admin Street', area: 'Admin Area', city: 'Madanapalle', state: 'Andhra Pradesh', pincode: '517325' },
        role: 'admin',
        isVerified: true
      },
      {
        name: 'Mohana Admin',
        email: 'mohana@gmail.com',
        password: 'Mohana@123',
        phone: '9876543202',
        defaultAddress: { street: '125 Admin Street', area: 'Admin Area', city: 'Madanapalle', state: 'Andhra Pradesh', pincode: '517325' },
        role: 'admin',
        isVerified: true
      },
      {
        name: 'Prakash Admin',
        email: 'prakash@gmail.com',
        password: 'Prakash@123',
        phone: '9876543203',
        defaultAddress: { street: '126 Admin Street', area: 'Admin Area', city: 'Madanapalle', state: 'Andhra Pradesh', pincode: '517325' },
        role: 'admin',
        isVerified: true
      },
      {
        name: 'Manasa Admin',
        email: 'manasa@gmail.com',
        password: 'Manasa@123',
        phone: '9876543204',
        defaultAddress: { street: '127 Admin Street', area: 'Admin Area', city: 'Madanapalle', state: 'Andhra Pradesh', pincode: '517325' },
        role: 'admin',
        isVerified: true
      },
      {
        name: 'Purush Admin',
        email: 'purush@gmail.com',
        password: 'Purush@123',
        phone: '9876543205',
        defaultAddress: { street: '128 Admin Street', area: 'Admin Area', city: 'Madanapalle', state: 'Andhra Pradesh', pincode: '517325' },
        role: 'admin',
        isVerified: true
      },
      {
        name: 'Nithish Admin',
        email: 'nithish@gmail.com',
        password: 'Nithish@123',
        phone: '9876543206',
        defaultAddress: { street: '129 Admin Street', area: 'Admin Area', city: 'Madanapalle', state: 'Andhra Pradesh', pincode: '517325' },
        role: 'admin',
        isVerified: true
      },
      {
        name: 'Demo Customer',
        email: 'customer@demo.com',
        password: 'Customer@123',
        phone: '9876543210',
        defaultAddress: { street: '123 Main Street', area: 'Gandhi Nagar', city: 'Madanapalle', state: 'Andhra Pradesh', pincode: '517325' },
        role: 'customer',
        isVerified: true
      },
      {
        name: 'Test User',
        email: 'test@freshmart.com',
        password: 'TestUser@456',
        phone: '9876543212',
        defaultAddress: { street: '789 Test Avenue', area: 'Test Colony', city: 'Madanapalle', state: 'Andhra Pradesh', pincode: '517325' },
        role: 'customer',
        isVerified: true
      }
    ];

    console.log('Starting demo users creation');
    for (const u of demoUsers) {
      try {
        console.log(`Creating user: ${u.email}`);
        const user = await User.create(u);
        console.log(`✅ Created demo user: ${u.email}`);
      } catch (e) {
        console.warn(`❌ Failed to create demo user ${u.email}:`, e instanceof Error ? e.message : String(e));
      }
    }
  } catch (e) {
    console.warn('Skipping demo users seed:', e instanceof Error ? e.message : String(e));
  }
}

// Create sample banners if missing (development only)
async function ensureSampleBanners() {
  try {
    if (process.env.NODE_ENV === 'production') return;

    const sampleBanners = [
      {
        title: 'Fresh Groceries Delivered',
        description: 'Get farm-fresh vegetables, fruits, and dairy products delivered to your doorstep in Madanapalle within 30 minutes.',
        imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&h=600&fit=crop',
        linkUrl: '/products',
        order: 1,
        isActive: true
      },
      {
        title: 'Organic Collection',
        description: 'Discover our premium organic produce collection. 100% natural, pesticide-free, and certified organic.',
        imageUrl: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=1200&h=600&fit=crop',
        linkUrl: '/products?organic=true',
        order: 2,
        isActive: true
      },
      {
        title: 'Same Day Delivery',
        description: 'Order before 6 PM and get your groceries delivered the same day. Free delivery on orders above ₹500.',
        imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200&h=600&fit=crop',
        linkUrl: '/products',
        order: 3,
        isActive: true
      },
      {
        title: 'Seasonal Fruits Festival',
        description: 'Enjoy up to 30% off on seasonal fruits. Fresh mangoes, watermelons, and more!',
        imageUrl: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1200&h=600&fit=crop',
        linkUrl: '/products?category=fruits',
        order: 4,
        isActive: true
      },
      {
        title: 'Farm Fresh Vegetables',
        description: 'Directly sourced from local farms. Chemical-free vegetables at your doorstep.',
        imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1200&h=600&fit=crop',
        linkUrl: '/products?category=vegetables',
        order: 5,
        isActive: true
      },
      {
        title: 'Weekend Special Offers',
        description: 'Get flat 20% off on all dairy products this weekend. Limited time offer!',
        imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=1200&h=600&fit=crop',
        linkUrl: '/products?category=dairy',
        order: 6,
        isActive: true
      },
      {
        title: 'Healthy Living Starts Here',
        description: 'Choose from our wide range of organic herbs and spices for a healthier lifestyle.',
        imageUrl: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?w=1200&h=600&fit=crop',
        linkUrl: '/products?category=herbs',
        order: 7,
        isActive: true
      },
      {
        title: 'Bulk Orders Welcome',
        description: 'Planning an event? Get special discounts on bulk orders. Contact us for custom quotes.',
        imageUrl: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1200&h=600&fit=crop',
        linkUrl: '/products',
        order: 8,
        isActive: true
      }
    ];

    for (const bannerData of sampleBanners) {
      const [existing, created] = await Banner.findOrCreate({
        where: { title: bannerData.title },
        defaults: bannerData,
      });
      if (created) {
        console.log(`Created sample banner: ${bannerData.title}`);
      }
    }
  } catch (e) {
    console.warn('Skipping sample banners seed:', e instanceof Error ? e.message : String(e));
  }
}

// Create sample products if missing (development only)
async function ensureSampleProducts() {
  try {
    if (process.env.NODE_ENV === 'production') return;

    console.log('Starting sample products creation');

    const sampleProducts = [
      {
        name: 'Fresh Tomatoes',
        description: 'Farm-fresh red tomatoes, perfect for cooking and salads',
        category: 'vegetables',
        subcategory: 'kg',
        price: 40.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1546470427-e5ac89b2b3b8?w=400&h=400&fit=crop' }],
        stock: { quantity: 50, threshold: 10 },
        ratings: { average: 4.5, count: 25 },
        farm: { name: 'Green Valley Farm', organic: true },
        isActive: true,
        seasonal: true
      },
      {
        name: 'Organic Bananas',
        description: 'Sweet and ripe organic bananas, rich in potassium',
        category: 'fruits',
        subcategory: 'bananas',
        price: 60.00,
        unit: 'dozen',
        images: [{ url: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=400&fit=crop' }],
        stock: { quantity: 30, threshold: 5 },
        ratings: { average: 4.8, count: 40 },
        farm: { name: 'Organic Farms Co.', organic: true },
        discount: { percentage: 10, validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() },
        isActive: true
      },
      {
        name: 'Fresh Milk',
        description: 'Pure cow milk, delivered fresh daily',
        category: 'dairy',
        subcategory: 'milk',
        price: 25.00,
        unit: 'liter',
        images: [{ url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&h=400&fit=crop' }],
        stock: { quantity: 20, threshold: 3 },
        ratings: { average: 4.7, count: 60 },
        farm: { name: 'Dairy Fresh', organic: false },
        isActive: true
      },
      {
        name: 'Green Spinach',
        description: 'Fresh green spinach leaves, rich in iron and vitamins',
        category: 'vegetables',
        subcategory: 'leafy-greens',
        price: 30.00,
        unit: 'bunch',
        images: [{ url: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=400&fit=crop' }],
        stock: { quantity: 25, threshold: 5 },
        ratings: { average: 4.3, count: 15 },
        farm: { name: 'Green Valley Farm', organic: true },
        isActive: true
      },
      {
        name: 'Red Apples',
        description: 'Crisp and sweet red apples, perfect for snacking',
        category: 'fruits',
        subcategory: 'apples',
        price: 120.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&h=400&fit=crop' }],
        stock: { quantity: 40, threshold: 8 },
        ratings: { average: 4.6, count: 35 },
        farm: { name: 'Hill Station Orchards', organic: false },
        discount: { percentage: 15, validUntil: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString() },
        isActive: true,
        bestSeller: true
      },
      {
        name: 'Fresh Carrots',
        description: 'Orange carrots, crunchy and nutritious',
        category: 'vegetables',
        subcategory: 'root-vegetables',
        price: 35.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1445282768818-728615cc910a?w=400&h=400&fit=crop' }],
        stock: { quantity: 35, threshold: 7 },
        ratings: { average: 4.4, count: 20 },
        farm: { name: 'Green Valley Farm', organic: true },
        isActive: true
      },
      {
        name: 'Sweet Oranges',
        description: 'Juicy and sweet oranges, rich in vitamin C',
        category: 'fruits',
        subcategory: 'citrus',
        price: 80.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1547514701-48b2ee3c9e4b?w=400&h=400&fit=crop' }],
        stock: { quantity: 45, threshold: 10 },
        ratings: { average: 4.7, count: 50 },
        farm: { name: 'Citrus Grove', organic: false },
        isActive: true,
        seasonal: true
      },
      {
        name: 'Fresh Eggs',
        description: 'Farm-fresh eggs from free-range chickens',
        category: 'dairy',
        subcategory: 'eggs',
        price: 120.00,
        unit: 'dozen',
        images: [{ url: 'https://images.unsplash.com/photo-1569288052389-dac9b01dc8a9?w=400&h=400&fit=crop' }],
        stock: { quantity: 30, threshold: 5 },
        ratings: { average: 4.6, count: 35 },
        farm: { name: 'Poultry Plus', organic: true },
        isActive: true
      },
      {
        name: 'Broccoli',
        description: 'Nutrient-rich broccoli florets, great for steaming',
        category: 'vegetables',
        subcategory: 'cruciferous',
        price: 50.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1458825601601-6b4dbe9b4d2b?w=400&h=400&fit=crop' }],
        stock: { quantity: 20, threshold: 4 },
        ratings: { average: 4.5, count: 25 },
        farm: { name: 'Green Valley Farm', organic: true },
        isActive: true
      },
      {
        name: 'Mangoes',
        description: 'Sweet and tropical mangoes, perfect for desserts',
        category: 'fruits',
        subcategory: 'tropical',
        price: 150.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1550640964-4775934d23f4?w=400&h=400&fit=crop' }],
        stock: { quantity: 25, threshold: 5 },
        ratings: { average: 4.8, count: 60 },
        farm: { name: 'Tropical Orchards', organic: false },
        discount: { percentage: 20, validUntil: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString() },
        isActive: true,
        bestSeller: true
      },
      {
        name: 'Greek Yogurt',
        description: 'Creamy Greek yogurt, high in protein',
        category: 'dairy',
        subcategory: 'yogurt',
        price: 180.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1579952363873-27d3bfad9c0d?w=400&h=400&fit=crop' }],
        stock: { quantity: 15, threshold: 3 },
        ratings: { average: 4.7, count: 40 },
        farm: { name: 'Dairy Fresh', organic: true },
        isActive: true
      },
      {
        name: 'Bell Peppers',
        description: 'Colorful bell peppers, great for salads and cooking',
        category: 'vegetables',
        subcategory: 'peppers',
        price: 60.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1561136594-7f37b46205e2?w=400&h=400&fit=crop' }],
        stock: { quantity: 30, threshold: 6 },
        ratings: { average: 4.4, count: 30 },
        farm: { name: 'Green Valley Farm', organic: false },
        isActive: true
      },
      {
        name: 'Strawberries',
        description: 'Fresh strawberries, sweet and juicy',
        category: 'fruits',
        subcategory: 'berries',
        price: 200.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=400&h=400&fit=crop' }],
        stock: { quantity: 20, threshold: 4 },
        ratings: { average: 4.9, count: 70 },
        farm: { name: 'Berry Fields', organic: true },
        isActive: true,
        seasonal: true
      },
      {
        name: 'Potatoes',
        description: 'Versatile potatoes, great for frying, boiling, or mashing',
        category: 'vegetables',
        subcategory: 'root-vegetables',
        price: 25.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&h=400&fit=crop' }],
        stock: { quantity: 100, threshold: 20 },
        ratings: { average: 4.3, count: 45 },
        farm: { name: 'Green Valley Farm', organic: false },
        isActive: true
      },
      {
        name: 'Pineapples',
        description: 'Tropical pineapples, sweet and tangy',
        category: 'fruits',
        subcategory: 'tropical',
        price: 90.00,
        unit: 'piece',
        images: [{ url: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=400&h=400&fit=crop' }],
        stock: { quantity: 15, threshold: 3 },
        ratings: { average: 4.6, count: 30 },
        farm: { name: 'Tropical Orchards', organic: true },
        isActive: true,
        seasonal: true
      },
      {
        name: 'Cheddar Cheese',
        description: 'Sharp cheddar cheese, perfect for sandwiches and snacks',
        category: 'dairy',
        subcategory: 'cheese',
        price: 250.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=400&h=400&fit=crop' }],
        stock: { quantity: 10, threshold: 2 },
        ratings: { average: 4.8, count: 50 },
        farm: { name: 'Dairy Fresh', organic: false },
        isActive: true
      },
      {
        name: 'Cucumbers',
        description: 'Fresh cucumbers, ideal for salads and pickling',
        category: 'vegetables',
        subcategory: 'cucumbers',
        price: 30.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1604972359063-2b22e9e7d6e4?w=400&h=400&fit=crop' }],
        stock: { quantity: 40, threshold: 8 },
        ratings: { average: 4.2, count: 25 },
        farm: { name: 'Green Valley Farm', organic: true },
        isActive: true
      },
      {
        name: 'Grapes',
        description: 'Seedless grapes, sweet and refreshing',
        category: 'fruits',
        subcategory: 'grapes',
        price: 120.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1537640538966-79f369166f8f?w=400&h=400&fit=crop' }],
        stock: { quantity: 35, threshold: 7 },
        ratings: { average: 4.7, count: 40 },
        farm: { name: 'Vineyard Hills', organic: false },
        discount: { percentage: 10, validUntil: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString() },
        isActive: true
      },
      {
        name: 'Butter',
        description: 'Creamy butter, made from fresh cream',
        category: 'dairy',
        subcategory: 'butter',
        price: 150.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&h=400&fit=crop' }],
        stock: { quantity: 20, threshold: 4 },
        ratings: { average: 4.5, count: 35 },
        farm: { name: 'Dairy Fresh', organic: true },
        isActive: true
      },
      {
        name: 'Onions',
        description: 'Red onions, essential for cooking',
        category: 'vegetables',
        subcategory: 'onions',
        price: 40.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop' }],
        stock: { quantity: 80, threshold: 15 },
        ratings: { average: 4.1, count: 30 },
        farm: { name: 'Green Valley Farm', organic: false },
        isActive: true
      },
      {
        name: 'Peaches',
        description: 'Soft and juicy peaches, summer favorites',
        category: 'fruits',
        subcategory: 'stone-fruits',
        price: 100.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=400&h=400&fit=crop' }],
        stock: { quantity: 25, threshold: 5 },
        ratings: { average: 4.8, count: 55 },
        farm: { name: 'Orchard Bliss', organic: true },
        isActive: true,
        seasonal: true
      },
      {
        name: 'Almond Milk',
        description: 'Dairy-free almond milk, nutritious and tasty',
        category: 'dairy',
        subcategory: 'milk-alternatives',
        price: 180.00,
        unit: 'liter',
        images: [{ url: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&h=400&fit=crop' }],
        stock: { quantity: 15, threshold: 3 },
        ratings: { average: 4.6, count: 40 },
        farm: { name: 'Nutty Farms', organic: true },
        isActive: true
      },
      {
        name: 'Zucchini',
        description: 'Green zucchini, great for grilling and stir-fries',
        category: 'vegetables',
        subcategory: 'squash',
        price: 45.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop' }],
        stock: { quantity: 30, threshold: 6 },
        ratings: { average: 4.3, count: 20 },
        farm: { name: 'Green Valley Farm', organic: true },
        isActive: true
      },
      {
        name: 'Blueberries',
        description: 'Antioxidant-rich blueberries, perfect for smoothies',
        category: 'fruits',
        subcategory: 'berries',
        price: 300.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?w=400&h=400&fit=crop' }],
        stock: { quantity: 10, threshold: 2 },
        ratings: { average: 4.9, count: 60 },
        farm: { name: 'Berry Fields', organic: true },
        isActive: true
      },
      {
        name: 'Sour Cream',
        description: 'Rich sour cream for dips and baking',
        category: 'dairy',
        subcategory: 'cream',
        price: 120.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=400&fit=crop' }],
        stock: { quantity: 12, threshold: 3 },
        ratings: { average: 4.4, count: 25 },
        farm: { name: 'Dairy Fresh', organic: false },
        isActive: true
      },
      {
        name: 'Garlic',
        description: 'Fresh garlic bulbs, aromatic and flavorful',
        category: 'vegetables',
        subcategory: 'herbs',
        price: 80.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1509467990096-3e4d4b9d2e3d?w=400&h=400&fit=crop' }],
        stock: { quantity: 50, threshold: 10 },
        ratings: { average: 4.5, count: 35 },
        farm: { name: 'Green Valley Farm', organic: true },
        isActive: true
      },
      {
        name: 'Kiwi',
        description: 'Fuzzy kiwi fruits, packed with vitamins',
        category: 'fruits',
        subcategory: 'exotic',
        price: 150.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop' }],
        stock: { quantity: 20, threshold: 4 },
        ratings: { average: 4.7, count: 45 },
        farm: { name: 'Exotic Fruits Co.', organic: false },
        isActive: true
      },
      {
        name: 'Cottage Cheese',
        description: 'Low-fat cottage cheese, high in protein',
        category: 'dairy',
        subcategory: 'cheese',
        price: 200.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&h=400&fit=crop' }],
        stock: { quantity: 18, threshold: 4 },
        ratings: { average: 4.6, count: 30 },
        farm: { name: 'Dairy Fresh', organic: true },
        isActive: true
      },
      {
        name: 'Sweet Potatoes',
        description: 'Orange sweet potatoes, nutritious and sweet',
        category: 'vegetables',
        subcategory: 'root-vegetables',
        price: 50.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?w=400&h=400&fit=crop' }],
        stock: { quantity: 40, threshold: 8 },
        ratings: { average: 4.4, count: 25 },
        farm: { name: 'Green Valley Farm', organic: true },
        isActive: true
      },
      {
        name: 'Pears',
        description: 'Juicy pears, soft and sweet',
        category: 'fruits',
        subcategory: 'stone-fruits',
        price: 110.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1541735498-1e7a1c6e1e7c?w=400&h=400&fit=crop' }],
        stock: { quantity: 30, threshold: 6 },
        ratings: { average: 4.5, count: 40 },
        farm: { name: 'Orchard Bliss', organic: false },
        isActive: true
      },
      {
        name: 'Whipping Cream',
        description: 'Heavy whipping cream for desserts',
        category: 'dairy',
        subcategory: 'cream',
        price: 140.00,
        unit: 'liter',
        images: [{ url: 'https://images.unsplash.com/photo-1559054663-e431ec5e6e13?w=400&h=400&fit=crop' }],
        stock: { quantity: 10, threshold: 2 },
        ratings: { average: 4.8, count: 50 },
        farm: { name: 'Dairy Fresh', organic: true },
        isActive: true
      },
      {
        name: 'Cauliflower',
        description: 'White cauliflower, versatile for cooking',
        category: 'vegetables',
        subcategory: 'cruciferous',
        price: 35.00,
        unit: 'piece',
        images: [{ url: 'https://images.unsplash.com/photo-1566842600175-b6e6c4b3d9e9?w=400&h=400&fit=crop' }],
        stock: { quantity: 25, threshold: 5 },
        ratings: { average: 4.2, count: 20 },
        farm: { name: 'Green Valley Farm', organic: true },
        isActive: true
      },
      {
        name: 'Raspberries',
        description: 'Tart raspberries, great for desserts',
        category: 'fruits',
        subcategory: 'berries',
        price: 250.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop' }],
        stock: { quantity: 15, threshold: 3 },
        ratings: { average: 4.9, count: 65 },
        farm: { name: 'Berry Fields', organic: true },
        isActive: true
      },
      {
        name: 'Mozzarella Cheese',
        description: 'Soft mozzarella cheese for pizzas and salads',
        category: 'dairy',
        subcategory: 'cheese',
        price: 220.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1563620915-8478239ee08f?w=400&h=400&fit=crop' }],
        stock: { quantity: 12, threshold: 3 },
        ratings: { average: 4.7, count: 45 },
        farm: { name: 'Dairy Fresh', organic: false },
        isActive: true
      },
      {
        name: 'Eggplant',
        description: 'Purple eggplants, perfect for grilling',
        category: 'vegetables',
        subcategory: 'eggplant',
        price: 55.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=400&h=400&fit=crop' }],
        stock: { quantity: 20, threshold: 4 },
        ratings: { average: 4.3, count: 25 },
        farm: { name: 'Green Valley Farm', organic: true },
        isActive: true
      },
      {
        name: 'Cherries',
        description: 'Sweet cherries, handpicked from orchards',
        category: 'fruits',
        subcategory: 'stone-fruits',
        price: 400.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1528821128474-27f963b53a9a?w=400&h=400&fit=crop' }],
        stock: { quantity: 10, threshold: 2 },
        ratings: { average: 4.8, count: 70 },
        farm: { name: 'Orchard Bliss', organic: true },
        isActive: true,
        seasonal: true
      },
      {
        name: 'Feta Cheese',
        description: 'Crumbly feta cheese, ideal for salads',
        category: 'dairy',
        subcategory: 'cheese',
        price: 300.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=400&h=400&fit=crop' }],
        stock: { quantity: 8, threshold: 2 },
        ratings: { average: 4.6, count: 40 },
        farm: { name: 'Dairy Fresh', organic: true },
        isActive: true
      },
      {
        name: 'Kale',
        description: 'Nutritious kale leaves, superfood',
        category: 'vegetables',
        subcategory: 'leafy-greens',
        price: 60.00,
        unit: 'bunch',
        images: [{ url: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=400&fit=crop' }],
        stock: { quantity: 25, threshold: 5 },
        ratings: { average: 4.5, count: 30 },
        farm: { name: 'Green Valley Farm', organic: true },
        isActive: true
      },
      {
        name: 'Apricots',
        description: 'Soft apricots, sweet and tangy',
        category: 'fruits',
        subcategory: 'stone-fruits',
        price: 130.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop' }],
        stock: { quantity: 20, threshold: 4 },
        ratings: { average: 4.7, count: 35 },
        farm: { name: 'Orchard Bliss', organic: false },
        isActive: true
      },
      {
        name: 'Ricotta Cheese',
        description: 'Creamy ricotta cheese for Italian dishes',
        category: 'dairy',
        subcategory: 'cheese',
        price: 190.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1563620915-8478239ee08f?w=400&h=400&fit=crop' }],
        stock: { quantity: 10, threshold: 2 },
        ratings: { average: 4.5, count: 25 },
        farm: { name: 'Dairy Fresh', organic: true },
        isActive: true
      },
      {
        name: 'Asparagus',
        description: 'Fresh asparagus spears, tender and flavorful',
        category: 'vegetables',
        subcategory: 'asparagus',
        price: 80.00,
        unit: 'bunch',
        images: [{ url: 'https://images.unsplash.com/photo-1458825601601-6b4dbe9b4d2b?w=400&h=400&fit=crop' }],
        stock: { quantity: 15, threshold: 3 },
        ratings: { average: 4.4, count: 20 },
        farm: { name: 'Green Valley Farm', organic: true },
        isActive: true,
        seasonal: true
      },
      {
        name: 'Plums',
        description: 'Juicy plums, perfect for eating fresh',
        category: 'fruits',
        subcategory: 'stone-fruits',
        price: 140.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=400&h=400&fit=crop' }],
        stock: { quantity: 25, threshold: 5 },
        ratings: { average: 4.6, count: 40 },
        farm: { name: 'Orchard Bliss', organic: true },
        isActive: true
      }
    ];

    for (const productData of sampleProducts) {
      try {
        console.log(`Creating product: ${productData.name}`);
        const [existing, created] = await Product.findOrCreate({
          where: { name: productData.name },
          defaults: productData,
        });
        if (created) {
          console.log(`✅ Created sample product: ${productData.name}`);
        }
      } catch (e) {
        console.warn(`❌ Failed to create sample product ${productData.name}:`, e instanceof Error ? e.message : String(e));
      }
    }
  } catch (e) {
    console.warn('Skipping sample products seed:', e instanceof Error ? e.message : String(e));
  }
}

// API Routes - Mount auth routes first
app.use('/api/auth', authRoutes);  // Mount auth routes at /api/auth
app.use('/api/auth/profile', profileRoutes);  // Mount profile routes under /api/auth/profile

// Mount other routes
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/admin/system', systemRoutes);
app.use('/api/admin/users', adminUsersRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/combos', comboRoutes);
app.use('/api/offers', offerRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Madanapalle Fresh Mart API is running',
    timestamp: new Date().toISOString()
  });
});

/**
 * @typedef {import('express').Request} Request
 * @typedef {import('express').Response} Response
 * @typedef {import('express').NextFunction} NextFunction
 */

// Error handling middleware
app.use((
  /** @type {any} */ err,
  /** @type {Request} */ req,
  /** @type {Response} */ res,
  /** @type {NextFunction} */ next
) => {
  // Log detailed error for debugging
  console.error('Server Error:', {
    message: err.message || 'Unknown error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString(),
    userAgent: req.get('User-Agent')
  });
  
  // Don't expose internal errors to client
  res.status(500).json({
    success: false,
    message: 'Something went wrong. Please try again later.',
    ...(process.env.NODE_ENV === 'development' && { error: err.message })
  });
});

// 404 handler
app.use((/** @type {Request} */ req, /** @type {Response} */ res) => {
  res.status(404).json({ 
    success: false,
    message: 'Route not found' 
  });
});

const PORT = process.env.PORT || 5000;

// Start the server
let server;
const startServer = async () => {
  try {
    // Initialize database connection and sync models
    await connectDB();
    await sequelize.sync({ force: process.env.NODE_ENV === 'development' });
    console.log('✅ Database synchronized successfully');

    // Seed sample data after sync
    await ensureSampleProducts();
    await ensureSampleBanners();
    await ensureDemoUsers();

    server = app.listen(PORT, () => {
      console.log(`🚀 Madanapalle Fresh Mart server running on port ${PORT}`);
      console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    });

    return server;
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});
