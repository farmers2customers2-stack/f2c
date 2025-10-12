const { Sequelize } = require('sequelize');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const path = require('path');

console.log('🚀 Starting FreshMart Database Setup...');

// Use SQLite for development
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../database.sqlite'),
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  define: {
    timestamps: true,
    underscored: false,
    freezeTableName: false
  }
});

async function setupTables() {
  try {
    console.log('🔧 Setting up database tables...');
    await sequelize.authenticate();
    console.log('✅ Connected to SQLite database successfully!');
    
    // Sync all models (create tables)
    await sequelize.sync({ force: true }); // Use force: true to recreate tables
    console.log('✅ All tables created successfully!');
    
  } catch (error) {
    console.error('❌ Error setting up tables:', error.message);
    throw error;
  }
}

async function seedDatabase() {
  try {
    console.log('🌱 Seeding database with sample data...');
    
    // Import models
    const { User, Product, Banner, Content, FAQ } = require('../models');
    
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
        orderCount: 0,
        loyaltyPoints: 0,
        totalSpent: 0.00,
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
        orderCount: 0,
        loyaltyPoints: 0,
        totalSpent: 0.00,
      },
      {
        name: 'Test User',
        email: 'test@freshmart.com',
        password: await bcrypt.hash('TestUser@456', 12),
        phone: '9876543212',
        address: { 
          street: '789 Test Avenue', 
          area: 'Test Colony', 
          city: 'Madanapalle', 
          state: 'Andhra Pradesh', 
          pincode: '517325' 
        },
        role: 'customer',
        isVerified: true,
        orderCount: 0,
        loyaltyPoints: 0,
        totalSpent: 0.00,
      },
    ];

    for (const userData of demoUsers) {
      await User.create(userData);
      console.log(`👤 Created user: ${userData.email}`);
    }

    // Create sample products
    const sampleProducts = [
      {
        name: 'Fresh Tomatoes',
        description: 'Farm-fresh red tomatoes, perfect for cooking and salads. Grown locally in Madanapalle region.',
        category: 'vegetables',
        subcategory: 'fresh-vegetables',
        price: 40.00,
        unit: 'kg',
        images: [{ 
          url: 'https://images.unsplash.com/photo-1546470427-e5ac89b2b3b8?w=400&h=400&fit=crop',
          alt: 'Fresh Red Tomatoes'
        }],
        stock: { quantity: 50, threshold: 10 },
        ratings: { average: 4.5, count: 25 },
        farm: { name: 'Green Valley Farm', organic: true, location: 'Madanapalle' },
        isActive: true,
        isFeatured: true,
        bestSeller: true,
        seasonal: false,
        freshness: { expiryDate: null },
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Organic Bananas',
        description: 'Sweet and ripe organic bananas, rich in potassium and natural sugars. Perfect for breakfast.',
        category: 'fruits',
        subcategory: 'tropical-fruits',
        price: 60.00,
        unit: 'dozen',
        images: [{ 
          url: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=400&fit=crop',
          alt: 'Organic Bananas'
        }],
        stock: { quantity: 30, threshold: 5 },
        ratings: { average: 4.8, count: 40 },
        farm: { name: 'Organic Farms Co.', organic: true, location: 'Chittoor' },
        isActive: true,
        isFeatured: true,
        seasonal: false,
        freshness: { expiryDate: null },
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Fresh Milk',
        description: 'Pure cow milk, delivered fresh daily from local dairy farms. Rich in calcium and proteins.',
        category: 'dairy',
        subcategory: 'milk-products',
        price: 25.00,
        unit: 'liter',
        images: [{ 
          url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&h=400&fit=crop',
          alt: 'Fresh Milk'
        }],
        stock: { quantity: 20, threshold: 3 },
        ratings: { average: 4.7, count: 60 },
        farm: { name: 'Dairy Fresh', organic: false, location: 'Madanapalle' },
        isActive: true,
        isFeatured: true,
        seasonal: false,
        freshness: { expiryDate: null },
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Green Spinach',
        description: 'Fresh green spinach leaves, rich in iron and vitamins. Ideal for healthy cooking.',
        category: 'vegetables',
        subcategory: 'leafy-greens',
        price: 30.00,
        unit: 'bundle',
        images: [{ 
          url: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=400&fit=crop',
          alt: 'Green Spinach'
        }],
        stock: { quantity: 25, threshold: 5 },
        ratings: { average: 4.3, count: 15 },
        farm: { name: 'Green Valley Farm', organic: true, location: 'Madanapalle' },
        isActive: true,
        isFeatured: true,
        seasonal: false,
        freshness: { expiryDate: null },
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Red Apples',
        description: 'Crisp and sweet red apples, perfect for snacking. Imported from Kashmir orchards.',
        category: 'fruits',
        subcategory: 'seasonal-fruits',
        price: 120.00,
        unit: 'kg',
        images: [{ 
          url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&h=400&fit=crop',
          alt: 'Red Apples'
        }],
        stock: { quantity: 40, threshold: 8 },
        ratings: { average: 4.6, count: 35 },
        farm: { name: 'Hill Station Orchards', organic: false, location: 'Kashmir' },
        isActive: true,
        isFeatured: true,
        bestSeller: true,
        seasonal: false,
        freshness: { expiryDate: null },
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Fresh Carrots',
        description: 'Orange carrots, crunchy and nutritious. Rich in beta-carotene and fiber.',
        category: 'vegetables',
        subcategory: 'root-vegetables',
        price: 35.00,
        unit: 'kg',
        images: [{ 
          url: 'https://images.unsplash.com/photo-1445282768818-728615cc910a?w=400&h=400&fit=crop',
          alt: 'Fresh Carrots'
        }],
        stock: { quantity: 35, threshold: 7 },
        ratings: { average: 4.4, count: 20 },
        farm: { name: 'Green Valley Farm', organic: true, location: 'Madanapalle' },
        isActive: true,
        isFeatured: true,
        seasonal: false,
        freshness: { expiryDate: null },
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Fresh Coriander',
        description: 'Aromatic fresh coriander leaves, perfect for garnishing and cooking.',
        category: 'herbs',
        subcategory: 'fresh-herbs',
        price: 15.00,
        unit: 'bundle',
        images: [{ 
          url: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?w=400&h=400&fit=crop',
          alt: 'Fresh Coriander'
        }],
        stock: { quantity: 20, threshold: 5 },
        ratings: { average: 4.2, count: 12 },
        farm: { name: 'Herb Garden', organic: true, location: 'Madanapalle' },
        isActive: true,
        seasonal: false,
        freshness: { expiryDate: null },
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Organic Paneer',
        description: 'Fresh homemade paneer from organic milk. High in protein and calcium.',
        category: 'dairy',
        subcategory: 'cheese-products',
        price: 180.00,
        unit: 'kg',
        images: [{ 
          url: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=400&fit=crop',
          alt: 'Organic Paneer'
        }],
        stock: { quantity: 15, threshold: 3 },
        ratings: { average: 4.9, count: 28 },
        farm: { name: 'Organic Dairy Co.', organic: true, location: 'Chittoor' },
        isActive: true,
        isFeatured: true,
        seasonal: false,
        freshness: { expiryDate: null },
        discount: { percentage: 0, validUntil: null }
      }
    ];

    for (const productData of sampleProducts) {
      await Product.create(productData);
      console.log(`🥬 Created product: ${productData.name}`);
    }

    // Create sample banners
    const sampleBanners = [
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

    for (const bannerData of sampleBanners) {
      await Banner.create(bannerData);
      console.log(`🎯 Created banner: ${bannerData.title}`);
    }

    // Create sample content pages
    const contentPages = [
      {
        slug: 'about',
        title: 'About FreshMart',
        content: 'Welcome to FreshMart, your trusted partner for fresh groceries in Madanapalle. We connect local farmers directly with customers, ensuring the freshest produce at the best prices.',
        isPublished: true
      },
      {
        slug: 'privacy-policy',
        title: 'Privacy Policy',
        content: 'Your privacy is important to us. This policy explains how we collect, use, and protect your personal information.',
        isPublished: true
      }
    ];

    for (const contentData of contentPages) {
      await Content.create(contentData);
      console.log(`📄 Created content: ${contentData.title}`);
    }

    // Create sample FAQs
    const faqs = [
      {
        question: 'What are your delivery hours?',
        answer: 'We deliver from 6 AM to 10 PM, 7 days a week. Same-day delivery is available for orders placed before 6 PM.',
        category: 'delivery',
        order: 1,
        isActive: true
      },
      {
        question: 'Do you deliver organic products?',
        answer: 'Yes! We have a wide range of certified organic products from local organic farms.',
        category: 'products',
        order: 2,
        isActive: true
      },
      {
        question: 'What payment methods do you accept?',
        answer: 'We accept Cash on Delivery (COD), UPI payments, and online payments through our secure payment gateway.',
        category: 'payment',
        order: 3,
        isActive: true
      }
    ];

    for (const faqData of faqs) {
      await FAQ.create(faqData);
      console.log(`❓ Created FAQ: ${faqData.question}`);
    }

    console.log('✅ Database seeded successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    throw error;
  }
}

async function main() {
  try {
    await setupTables();
    await seedDatabase();
    
    console.log('🎉 Database setup completed successfully!');
    console.log('📊 You can now start the server with: npm start');
    
    await sequelize.close();
    process.exit(0);
    
  } catch (error) {
    console.error('💥 Database setup failed:', error);
    process.exit(1);
  }
}

main();
