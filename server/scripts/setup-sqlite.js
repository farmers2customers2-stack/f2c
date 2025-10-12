const { Sequelize } = require('sequelize');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config();

console.log('🚀 Setting up SQLite database as fallback...');

// Create SQLite database in the server directory
const dbPath = path.join(__dirname, '../database/freshmart.sqlite');
console.log('📍 Database path:', dbPath);

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath,
  logging: false
});

async function setupDatabase() {
  try {
    console.log('🔧 Setting up SQLite database...');
    await sequelize.authenticate();
    console.log('✅ Connected to SQLite database successfully!');
    
    // Sync all models (create tables)
    await sequelize.sync({ force: true });
    console.log('✅ All tables created successfully!');
    
    // Import models
    const { User, Product, Banner, Content, FAQ } = require('../models');
    
    console.log('🌱 Seeding database with sample data...');
    
    // Create demo users
    const demoUsers = [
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
        isVerified: true,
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
        isVerified: true,
      }
    ];

    for (const userData of demoUsers) {
      await User.create(userData);
      console.log(`👤 Created user: ${userData.email}`);
    }

    // Create sample products
    const sampleProducts = [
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
      }
    ];

    for (const productData of sampleProducts) {
      await Product.create(productData);
      console.log(`🥬 Created product: ${productData.name}`);
    }

    console.log('✅ SQLite database setup completed successfully!');
    console.log('📊 Database location:', dbPath);
    
    await sequelize.close();
    
  } catch (error) {
    console.error('❌ Error setting up SQLite database:', error);
    throw error;
  }
}

setupDatabase();
