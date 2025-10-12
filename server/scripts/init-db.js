const path = require('path');
const { sequelize, connectDB } = require('../config/database');
const bcrypt = require('bcryptjs');

async function initializeDatabase() {
  try {
    console.log('🚀 Initializing FreshMart Database...');
    
    // Connect to database and sync tables
    await connectDB();
    
    // Import models after connection is established
    const { User, Product, Banner, Content, FAQ } = require('../models');
    
    // Force sync to create all tables
    console.log('🔧 Creating database tables...');
    await sequelize.sync({ force: true });
    console.log('✅ All tables created successfully!');
    
    console.log('🌱 Creating sample data...');
    
    // Create only admin user
    const adminUser = {
      name: 'Admin',
      email: 'admin@example.com',
      password: await bcrypt.hash('admin123', 12),
      phone: '9999999999',
      address: {
        street: 'Admin Street',
        area: 'Admin Area',
        city: 'Madanapalle',
        state: 'Andhra Pradesh',
        pincode: '517325'
      },
      role: /** @type {'admin'} */ ('admin'),
      isVerified: true,
    };
    const [user, created] = await User.findOrCreate({
      where: { email: adminUser.email },
      defaults: adminUser
    });
    if (created) {
      console.log(`👤 Created admin user: ${adminUser.email}`);
    }

    // Create sample products
    const products = [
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
        isActive: true,
        isFeatured: true,
        bestSeller: true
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
        isActive: true,
        isFeatured: true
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
        isActive: true,
        isFeatured: true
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
        isActive: true,
        isFeatured: true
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
        isActive: true,
        isFeatured: true,
        bestSeller: true
      }
    ];

    for (const productData of products) {
      const [product, created] = await Product.findOrCreate({
        where: { name: productData.name },
        defaults: productData
      });
      if (created) {
        console.log(`🥬 Created product: ${productData.name}`);
      }
    }

    // Create sample banners
    const banners = [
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
    ];

    for (const bannerData of banners) {
      const [banner, created] = await Banner.findOrCreate({
        where: { title: bannerData.title },
        defaults: bannerData
      });
      if (created) {
        console.log(`🎯 Created banner: ${bannerData.title}`);
      }
    }

    console.log('✅ Database initialization completed successfully!');
    console.log('🚀 You can now start the server!');
    
    await sequelize.close();
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    process.exit(1);
  }
}

initializeDatabase();
