const { Sequelize } = require('sequelize');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

console.log('🚀 Quick Database Setup...');

// Create database directory
const dbDir = path.join(__dirname, 'database');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
  console.log('📁 Created database directory');
}

// Initialize SQLite database
const dbPath = path.join(dbDir, 'freshmart.sqlite');
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath,
  logging: false
});

async function quickSetup() {
  try {
    // Test connection
    await sequelize.authenticate();
    console.log('✅ SQLite connected');

    // Import and define models directly
    const { DataTypes } = require('sequelize');

    // User model
    const User = sequelize.define('User', {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      name: { type: DataTypes.STRING(50), allowNull: false },
      email: { type: DataTypes.STRING, allowNull: false, unique: true },
      password: { type: DataTypes.STRING, allowNull: false },
      phone: { type: DataTypes.STRING(10), allowNull: false },
      address: { type: DataTypes.JSON, allowNull: false },
      role: { type: DataTypes.ENUM('customer', 'admin', 'delivery'), defaultValue: 'customer' },
      isVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
      preferences: { type: DataTypes.JSON, defaultValue: {} }
    });

    // Product model
    const Product = sequelize.define('Product', {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      name: { type: DataTypes.STRING(100), allowNull: false },
      description: { type: DataTypes.STRING(500), allowNull: false },
      category: { type: DataTypes.ENUM('vegetables', 'fruits', 'dairy', 'herbs', 'organic'), allowNull: false },
      subcategory: { type: DataTypes.STRING, allowNull: false },
      price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      unit: { type: DataTypes.ENUM('kg', 'gram', 'liter', 'ml', 'piece', 'dozen', 'bundle') },
      images: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
      ratings: { type: DataTypes.JSON, allowNull: false, defaultValue: { average: 0, count: 0 } },
      stock: { type: DataTypes.JSON, allowNull: false, defaultValue: { quantity: 0, threshold: 10 } },
      farm: { type: DataTypes.JSON, allowNull: false, defaultValue: { name: 'Local Farm', organic: false } },
      isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
      isFeatured: { type: DataTypes.BOOLEAN, defaultValue: false },
      bestSeller: { type: DataTypes.BOOLEAN, defaultValue: false }
    });

    // Create tables
    await sequelize.sync({ force: true });
    console.log('✅ Tables created');

    // Create sample data
    const adminUser = await User.create({
      name: 'Praveen Admin',
      email: 'praveen@gmail.com',
      password: await bcrypt.hash('Praveen@18', 12),
      phone: '9876543213',
      address: { street: '123 Admin Street', area: 'Admin Area', city: 'Madanapalle', state: 'Andhra Pradesh', pincode: '517325' },
      role: 'admin',
      isVerified: true
    });

    const customerUser = await User.create({
      name: 'Demo Customer',
      email: 'customer@demo.com',
      password: await bcrypt.hash('Customer@123', 12),
      phone: '9876543210',
      address: { street: '123 Main Street', area: 'Gandhi Nagar', city: 'Madanapalle', state: 'Andhra Pradesh', pincode: '517325' },
      role: 'customer',
      isVerified: true
    });

    console.log('👤 Created users');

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
      }
    ];

    for (const productData of products) {
      await Product.create(productData);
    }

    console.log('🥬 Created products');
    console.log('✅ Database setup complete!');
    console.log(`📍 Database location: ${dbPath}`);
    
    await sequelize.close();
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    console.error(error);
  }
}

quickSetup();
