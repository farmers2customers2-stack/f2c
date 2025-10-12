const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

console.log('🧪 Creating Comprehensive Test Data...');

async function createTestData() {
  try {
    // Import models
    const models = require('../models');
    const { User, Product, Banner, Cart, Wishlist, Combo, Offer, Order } = models;

    console.log('🌱 Creating comprehensive test data...');

    // Create diverse users for testing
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
        name: 'Test Customer',
        email: 'test@customer.com',
        password: await bcrypt.hash('Test@123', 12),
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
        name: 'John Doe',
        email: 'john.doe@test.com',
        password: await bcrypt.hash('Test@123', 12),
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
      }
    ]);
    console.log(`👤 Created ${users.length} test users`);

    // Create comprehensive product catalog
    const products = await Product.bulkCreate([
      // Vegetables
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
        freshness: { expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
        isActive: true,
        isFeatured: true,
        bestSeller: true,
        seasonal: false,
        discount: { percentage: 10, validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) }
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
        freshness: { expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) },
        isActive: true,
        isFeatured: true,
        seasonal: true,
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Fresh Onions',
        description: 'Quality red onions for all your cooking needs.',
        category: 'vegetables',
        subcategory: 'fresh-vegetables',
        price: 35.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&h=400&fit=crop' }],
        stock: { quantity: 60, threshold: 15 },
        ratings: { average: 4.2, count: 30 },
        farm: { name: 'Local Farms', organic: false },
        freshness: { expiryDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) },
        isActive: true,
        isFeatured: false,
        bestSeller: true,
        seasonal: false,
        discount: { percentage: 0, validUntil: null }
      },
      // Fruits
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
        freshness: { expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) },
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
        freshness: { expiryDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) },
        isActive: true,
        isFeatured: true,
        bestSeller: true,
        seasonal: true,
        discount: { percentage: 15, validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }
      },
      {
        name: 'Fresh Mangoes',
        description: 'Sweet and juicy mangoes, king of fruits.',
        category: 'fruits',
        subcategory: 'tropical-fruits',
        price: 80.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&h=400&fit=crop' }],
        stock: { quantity: 35, threshold: 7 },
        ratings: { average: 4.7, count: 45 },
        farm: { name: 'Tropical Fruits Farm', organic: true },
        freshness: { expiryDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000) },
        isActive: true,
        isFeatured: true,
        seasonal: true,
        discount: { percentage: 0, validUntil: null }
      },
      // Dairy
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
        freshness: { expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) },
        isActive: true,
        isFeatured: true,
        seasonal: false,
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Paneer',
        description: 'Fresh cottage cheese, perfect for Indian dishes.',
        category: 'dairy',
        subcategory: 'cheese-products',
        price: 200.00,
        unit: 'kg',
        images: [{ url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=400&fit=crop' }],
        stock: { quantity: 15, threshold: 3 },
        ratings: { average: 4.4, count: 20 },
        farm: { name: 'Dairy Fresh', organic: false },
        freshness: { expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) },
        isActive: true,
        isFeatured: false,
        bestSeller: true,
        seasonal: false,
        discount: { percentage: 0, validUntil: null }
      }
    ]);
    console.log(`🥬 Created ${products.length} test products`);

    // Create test combos
    const combos = await Combo.bulkCreate([
      {
        name: 'Fresh Salad Combo',
        description: 'Perfect combination for a healthy salad',
        price: 120.00,
        discountPrice: 100.00,
        items: [
          { name: 'Tomatoes', quantity: 0.5, unit: 'kg', price: 20 },
          { name: 'Spinach', quantity: 2, unit: 'bundle', price: 60 },
          { name: 'Onions', quantity: 0.25, unit: 'kg', price: 9 }
        ],
        image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=400&fit=crop',
        isActive: true
      },
      {
        name: 'Fruit Lovers Pack',
        description: 'Best fruits for your daily nutrition',
        price: 250.00,
        discountPrice: 220.00,
        items: [
          { name: 'Bananas', quantity: 1, unit: 'dozen', price: 60 },
          { name: 'Apples', quantity: 0.5, unit: 'kg', price: 60 },
          { name: 'Mangoes', quantity: 0.5, unit: 'kg', price: 40 }
        ],
        image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=400&h=400&fit=crop',
        isActive: true
      }
    ]);
    console.log(`🛒 Created ${combos.length} test combos`);

    // Create test offers
    const offers = await Offer.bulkCreate([
      {
        title: 'Buy 2 Get 1 Free - Bananas',
        description: 'Buy 2 dozen bananas and get 1 dozen free',
        type: 'buy_x_get_y',
        conditions: { buyQuantity: 2, getQuantity: 1, productName: 'Organic Bananas' },
        discountValue: 60,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        isActive: true
      },
      {
        title: 'Free Tomatoes with Onion Purchase',
        description: 'Get 0.25kg tomatoes free when you buy 1kg onions',
        type: 'buy_x_get_y',
        conditions: { buyQuantity: 1, getQuantity: 0.25, productName: 'Fresh Onions', freeProduct: 'Fresh Tomatoes' },
        discountValue: 10,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
        isActive: true
      }
    ]);
    console.log(`🎁 Created ${offers.length} test offers`);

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
    console.log(`🎯 Created ${banners.length} test banners`);

    console.log('✅ Comprehensive test data created successfully!');
    console.log('🧪 Ready for end-to-end testing');

  } catch (error) {
    console.error('❌ Test data creation failed:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  }
}

module.exports = { createTestData };

// Run if called directly
if (require.main === module) {
  createTestData();
}
