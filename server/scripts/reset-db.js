const fs = require('fs');
const path = require('path');

console.log('🗑️ Resetting Database...');

// Delete the existing database file
const dbPath = path.join(__dirname, 'database', 'freshmart.sqlite');

if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
  console.log('✅ Deleted existing database');
} else {
  console.log('ℹ️ No existing database found');
}

// Now run the database initialization
console.log('🔄 Reinitializing database...');

// Import and run the existing models setup
const { connectDB } = require('../config/database');

async function resetAndInitialize() {
  try {
    // Connect to database (this will create a new SQLite file)
    await connectDB();
    console.log('✅ Database connection established');

    // Import all models to trigger table creation
    const models = require('../models');
    console.log('✅ Models loaded');

    // Force sync all models (recreate all tables)
    await models.sequelize.sync({ force: true });
    console.log('✅ All tables created');

    // Import the initialization script
    const bcrypt = require('bcryptjs');
    const { User, Product, Banner, Cart, Wishlist } = models;

    console.log('🌱 Creating sample data...');

    // Create users
    const users = await User.bulkCreate([
      {
        name: 'Praveen Admin',
        email: 'praveen@gmail.com',
        password: await bcrypt.hash('Praveen@18', 12),
        phone: '9876543213',
        address: { 
          street: '123 Admin Street', 
          area: 'Admin Area', 
          city: 'Madanapalle', 
          state: 'Andhra Pradesh', 
          pincode: '517325' 
        },
        role: 'admin',
        isVerified: true
      },
      {
        name: 'Demo Customer',
        email: 'customer@demo.com',
        password: await bcrypt.hash('Customer@123', 12),
        phone: '9876543210',
        address: { 
          street: '123 Main Street', 
          area: 'Gandhi Nagar', 
          city: 'Madanapalle', 
          state: 'Andhra Pradesh', 
          pincode: '517325' 
        },
        role: 'customer',
        isVerified: true
      },
      {
        name: 'Rajesh Kumar',
        email: 'rajesh.kumar@example.com',
        password: await bcrypt.hash('Customer@123', 12),
        phone: '9876543211',
        address: { 
          street: '45 Temple Street', 
          area: 'Raman Nagar', 
          city: 'Madanapalle', 
          state: 'Andhra Pradesh', 
          pincode: '517325' 
        },
        role: 'customer',
        isVerified: true
      },
      {
        name: 'Priya Sharma',
        email: 'priya.sharma@example.com',
        password: await bcrypt.hash('Customer@123', 12),
        phone: '9876543212',
        address: { 
          street: '78 Market Road', 
          area: 'Commercial Area', 
          city: 'Madanapalle', 
          state: 'Andhra Pradesh', 
          pincode: '517325' 
        },
        role: 'customer',
        isVerified: true
      },
      {
        name: 'Suresh Reddy',
        email: 'suresh.reddy@example.com',
        password: await bcrypt.hash('Customer@123', 12),
        phone: '9876543213',
        address: { 
          street: '12 College Road', 
          area: 'University Area', 
          city: 'Madanapalle', 
          state: 'Andhra Pradesh', 
          pincode: '517325' 
        },
        role: 'customer',
        isVerified: true
      },
      {
        name: 'Lakshmi Devi',
        email: 'lakshmi.devi@example.com',
        password: await bcrypt.hash('Customer@123', 12),
        phone: '9876543214',
        address: { 
          street: '89 Park Street', 
          area: 'Residential Colony', 
          city: 'Madanapalle', 
          state: 'Andhra Pradesh', 
          pincode: '517325' 
        },
        role: 'customer',
        isVerified: true
      },
      {
        name: 'Venkat Rao',
        email: 'venkat.rao@example.com',
        password: await bcrypt.hash('Customer@123', 12),
        phone: '9876543215',
        address: { 
          street: '56 Station Road', 
          area: 'Railway Colony', 
          city: 'Madanapalle', 
          state: 'Andhra Pradesh', 
          pincode: '517325' 
        },
        role: 'customer',
        isVerified: true
      }
    ]);
    console.log(`👤 Created ${users.length} users`);

    // Create products with all required fields
    const products = await Product.bulkCreate([
      {
        name: 'Fresh Tomatoes',
        description: 'Farm-fresh red tomatoes, perfect for cooking and salads.',
        category: 'vegetables',
        subcategory: 'fresh-vegetables',
        price: 40.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1546470427-e5ac89b2b3b8?w=400&h=400&fit=crop' }],
        stock: { quantity: 50, threshold: 10 },
        ratings: { average: 4.5, count: 25 },
        farm: { name: 'Green Valley Farm', organic: true },
        freshness: { expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }, // 7 days from now
        isActive: true,
        isFeatured: true,
        bestSeller: true,
        seasonal: false,
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Organic Bananas',
        description: 'Sweet and ripe organic bananas, rich in potassium.',
        category: 'fruits',
        subcategory: 'tropical-fruits',
        price: 60.00,
        unit: 'dozen',
        images: [{ url: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=400&fit=crop' }],
        stock: { quantity: 30, threshold: 5 },
        ratings: { average: 4.8, count: 40 },
        farm: { name: 'Organic Farms Co.', organic: true },
        freshness: { expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) }, // 5 days from now
        isActive: true,
        isFeatured: true,
        seasonal: true,
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Fresh Milk',
        description: 'Pure cow milk, delivered fresh daily.',
        category: 'dairy',
        subcategory: 'milk-products',
        price: 25.00,
        unit: 'liter',
        images: [{ url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&h=400&fit=crop' }],
        stock: { quantity: 20, threshold: 3 },
        ratings: { average: 4.7, count: 60 },
        farm: { name: 'Dairy Fresh', organic: false },
        freshness: { expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) }, // 3 days from now
        isActive: true,
        isFeatured: true,
        seasonal: false,
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Green Spinach',
        description: 'Fresh green spinach leaves, rich in iron and vitamins.',
        category: 'vegetables',
        subcategory: 'leafy-greens',
        price: 30.00,
        unit: 'bundle',
        images: [{ url: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=400&fit=crop' }],
        stock: { quantity: 25, threshold: 5 },
        ratings: { average: 4.3, count: 15 },
        farm: { name: 'Green Valley Farm', organic: true },
        freshness: { expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) }, // 2 days from now
        isActive: true,
        isFeatured: true,
        seasonal: true,
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Red Apples',
        description: 'Crisp and sweet red apples, perfect for snacking.',
        category: 'fruits',
        subcategory: 'seasonal-fruits',
        price: 120.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&h=400&fit=crop' }],
        stock: { quantity: 40, threshold: 8 },
        ratings: { average: 4.6, count: 35 },
        farm: { name: 'Hill Station Orchards', organic: false },
        freshness: { expiryDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) }, // 14 days from now
        isActive: true,
        isFeatured: true,
        bestSeller: true,
        seasonal: true,
        discount: { percentage: 0, validUntil: null }
      }
    ]);
    console.log(`🥬 Created ${products.length} products`);

    // Create banners
    const banners = await Banner.bulkCreate([
      {
        title: 'Fresh Groceries Delivered',
        subtitle: 'Get farm-fresh vegetables, fruits, and dairy products delivered to your doorstep in Madanapalle within 30 minutes.',
        imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&h=600&fit=crop',
        buttonText: 'Shop Now',
        buttonLink: '/products',
        backgroundColor: '#4caf50',
        textColor: '#ffffff',
        order: 1,
        isActive: true
      },
      {
        title: 'Organic Collection',
        subtitle: 'Discover our premium organic produce collection. 100% natural, pesticide-free, and certified organic.',
        imageUrl: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=1200&h=600&fit=crop',
        buttonText: 'Browse Organic',
        buttonLink: '/products?organic=true',
        backgroundColor: '#2e7d32',
        textColor: '#ffffff',
        order: 2,
        isActive: true
      }
    ]);
    console.log(`🎯 Created ${banners.length} banners`);

    // Test the queries
    console.log('🧪 Testing database queries...');
    
    const featuredProducts = await Product.findAll({
      where: { 
        isActive: true,
        isFeatured: true 
      },
      limit: 8,
      order: [['createdAt', 'DESC']]
    });
    console.log(`✅ Featured products query successful: ${featuredProducts.length} products found`);

    const allProducts = await Product.findAll({
      where: { isActive: true },
      limit: 10
    });
    console.log(`✅ All products query successful: ${allProducts.length} products found`);

    await models.sequelize.close();
    console.log('🎉 Database reset and initialization completed successfully!');
    console.log('📍 Database location:', dbPath);
    console.log('🚀 You can now start the server with: node server.js');

  } catch (error) {
    console.error('❌ Database reset failed:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  }
}

resetAndInitialize();
