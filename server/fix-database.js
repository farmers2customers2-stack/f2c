const { sequelize } = require('./config/database');
const fs = require('fs');
const path = require('path');

async function fixDatabase() {
  try {
    console.log('🔧 Starting database fix...');
    
    // Connect to database
    await sequelize.authenticate();
    console.log('✅ Database connection established');
    
    // Drop all tables and recreate them
    console.log('🗑️  Dropping all tables...');
    await sequelize.drop();
    
    console.log('🔄 Recreating all tables...');
    
    // Import all models to ensure they're registered
    const modelsPath = path.join(__dirname, 'models');
    const modelFiles = fs.readdirSync(modelsPath)
      .filter(file => file.endsWith('.js') && file !== 'index.js');
    
    console.log('📁 Loading models:', modelFiles);
    
    for (const file of modelFiles) {
      const modelPath = path.join(modelsPath, file);
      try {
        require(modelPath);
        console.log(`✅ Loaded model: ${file}`);
      } catch (error) {
        console.log(`⚠️  Could not load model ${file}:`, error.message);
      }
    }
    
    // Sync all models
    await sequelize.sync({ force: true });
    console.log('✅ All tables recreated successfully');
    
    // Seed with sample data
    console.log('🌱 Seeding sample data...');
    
    // Import models
    const User = require('./models/User');
    const Product = require('./models/Product');
    
    // Create admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@freshmart.com',
      password: 'Admin@123',
      role: 'admin',
      isVerified: true
    });
    console.log('✅ Admin user created');
    
    // Create sample user
    const sampleUser = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'User@123',
      role: 'customer',
      isVerified: true
    });
    console.log('✅ Sample user created');
    
    // Create sample products
    const sampleProducts = [
      {
        name: 'Fresh Apples',
        description: 'Crisp and sweet red apples',
        category: 'fruits',
        subcategory: 'citrus',
        price: 3.99,
        unit: 'kg',
        stock: { quantity: 50, unit: 'kg', threshold: 10 },
        images: ['apple1.jpg', 'apple2.jpg'],
        ratings: { average: 4.5, count: 25 },
        farm: { name: 'Green Valley Farm', location: 'California', organic: true },
        isActive: true,
        bestSeller: true,
        seasonal: false,
        freshness: { harvestedAt: new Date(), expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }
      },
      {
        name: 'Organic Bananas',
        description: 'Sweet organic bananas',
        category: 'fruits',
        subcategory: 'tropical',
        price: 2.49,
        unit: 'dozen',
        stock: { quantity: 30, unit: 'dozen', threshold: 5 },
        images: ['banana1.jpg'],
        ratings: { average: 4.2, count: 18 },
        farm: { name: 'Tropical Farms', location: 'Florida', organic: true },
        isActive: true,
        bestSeller: false,
        seasonal: true,
        freshness: { harvestedAt: new Date(), expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) }
      },
      {
        name: 'Fresh Tomatoes',
        description: 'Juicy red tomatoes',
        category: 'vegetables',
        subcategory: 'nightshades',
        price: 4.99,
        unit: 'kg',
        stock: { quantity: 25, unit: 'kg', threshold: 8 },
        images: ['tomato1.jpg'],
        ratings: { average: 4.0, count: 12 },
        farm: { name: 'Sunny Acres', location: 'Texas', organic: false },
        isActive: true,
        bestSeller: true,
        seasonal: false,
        freshness: { harvestedAt: new Date(), expiresAt: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000) }
      },
      {
        name: 'Organic Milk',
        description: 'Fresh organic whole milk',
        category: 'dairy',
        subcategory: 'milk',
        price: 5.99,
        unit: 'liter',
        stock: { quantity: 20, unit: 'liter', threshold: 5 },
        images: ['milk1.jpg'],
        ratings: { average: 4.8, count: 35 },
        farm: { name: 'Happy Cow Dairy', location: 'Wisconsin', organic: true },
        isActive: true,
        bestSeller: true,
        seasonal: false,
        freshness: { harvestedAt: new Date(), expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) }
      },
      {
        name: 'Fresh Mint',
        description: 'Aromatic fresh mint leaves',
        category: 'herbs',
        subcategory: 'leafy',
        price: 1.99,
        unit: 'bundle',
        stock: { quantity: 15, unit: 'bundle', threshold: 3 },
        images: ['mint1.jpg'],
        ratings: { average: 4.3, count: 8 },
        farm: { name: 'Herb Garden Co', location: 'Oregon', organic: true },
        isActive: true,
        bestSeller: false,
        seasonal: true,
        freshness: { harvestedAt: new Date(), expiresAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) }
      }
    ];
    
    for (const productData of sampleProducts) {
      await Product.create(productData);
    }
    console.log(`✅ Created ${sampleProducts.length} sample products`);
    
    console.log('🎉 Database fix completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`- Admin user: admin@freshmart.com (password: Admin@123)`);
    console.log(`- Sample user: john@example.com (password: User@123)`);
    console.log(`- Products created: ${sampleProducts.length}`);
    
  } catch (error) {
    console.error('❌ Database fix failed:', error);
    console.error('Stack trace:', error.stack);
  } finally {
    await sequelize.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the fix
fixDatabase();
