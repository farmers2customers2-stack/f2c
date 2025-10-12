const { Product } = require('../models');
const { sequelize } = require('../config/database');

const sampleProducts = [
  // Vegetables
  {
    name: 'Fresh Tomatoes',
    description: 'Farm-fresh red tomatoes, perfect for cooking and salads',
    category: 'vegetables',
    subcategory: 'tomatoes',
    price: 45.00,
    unit: 'kg',
    images: [{ url: 'https://images.unsplash.com/photo-1546470427-e5ac89b2b3b8?w=400&h=400&fit=crop' }],
    ratings: { average: 4.5, count: 120 },
    stock: { quantity: 100, threshold: 10 },
    farm: { name: 'Green Valley Farm', organic: true },
    isActive: true,
    seasonal: true
  },
  {
    name: 'Organic Carrots',
    description: 'Sweet and crunchy organic carrots',
    category: 'vegetables',
    subcategory: 'root-vegetables',
    price: 60.00,
    unit: 'kg',
    images: [{ url: 'https://images.unsplash.com/photo-1445282768818-728615cc910a?w=400&h=400&fit=crop' }],
    ratings: { average: 4.7, count: 85 },
    stock: { quantity: 75, threshold: 10 },
    farm: { name: 'Organic Harvest', organic: true },
    isActive: true
  },

  // Fruits
  {
    name: 'Alphonso Mangoes',
    description: 'Premium Alphonso mangoes from Ratnagiri',
    category: 'fruits',
    subcategory: 'tropical',
    price: 1200.00,
    unit: 'dozen',
    images: [{ url: 'https://images.unsplash.com/photo-1559179687-5777c2d4a9a4?w=400&h=400&fit=crop' }],
    ratings: { average: 4.8, count: 230 },
    stock: { quantity: 50, threshold: 5 },
    farm: { name: 'Mango Valley', organic: true },
    isActive: true,
    seasonal: true,
    discount: { percentage: 15, validUntil: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString() }
  },
  {
    name: 'Red Apples',
    description: 'Crisp and sweet red apples, perfect for snacking',
    category: 'fruits',
    subcategory: 'apples',
    price: 180.00,
    unit: 'kg',
    images: [{ url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&h=400&fit=crop' }],
    ratings: { average: 4.6, count: 175 },
    stock: { quantity: 120, threshold: 15 },
    farm: { name: 'Hill Station Orchards', organic: false },
    isActive: true,
    bestSeller: true
  },

  // Dairy
  {
    name: 'Organic Cow Milk',
    description: 'Fresh organic cow milk, pasteurized',
    category: 'dairy',
    subcategory: 'milk',
    price: 60.00,
    unit: 'liter',
    images: [{ url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&h=400&fit=crop' }],
    ratings: { average: 4.5, count: 320 },
    stock: { quantity: 200, threshold: 20 },
    farm: { name: 'Happy Cows Dairy', organic: true },
    isActive: true
  },
  {
    name: 'Fresh Paneer',
    description: 'Homemade fresh paneer',
    category: 'dairy',
    subcategory: 'cheese',
    price: 400.00,
    unit: 'kg',
    images: [{ url: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=400&fit=crop' }],
    ratings: { average: 4.7, count: 210 },
    stock: { quantity: 30, threshold: 5 },
    farm: { name: 'Milk & More', organic: false },
    isActive: true
  },

  // Herbs
  {
    name: 'Fresh Coriander',
    description: 'Freshly picked coriander leaves',
    category: 'herbs',
    subcategory: 'leafy-greens',
    price: 10.00,
    unit: 'bundle',
    images: [{ url: 'https://images.unsplash.com/photo-1509358271058-acd22cc93898?w=400&h=400&fit=crop' }],
    ratings: { average: 4.3, count: 180 },
    stock: { quantity: 150, threshold: 20 },
    farm: { name: 'Herb Haven', organic: true },
    isActive: true
  },
  {
    name: 'Mint Leaves',
    description: 'Fresh mint leaves, great for chutneys and drinks',
    category: 'herbs',
    subcategory: 'leafy-greens',
    price: 15.00,
    unit: 'bundle',
    images: [{ url: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=400&fit=crop' }],
    ratings: { average: 4.4, count: 95 },
    stock: { quantity: 120, threshold: 15 },
    farm: { name: 'Aroma Herbs', organic: true },
    isActive: true,
    discount: { percentage: 10, validUntil: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString() }
  }
];

async function addSampleProducts() {
  try {
    // Sync the model with the database
    await sequelize.sync();
    
    // Add sample products
    for (const productData of sampleProducts) {
      await Product.create(productData);
      console.log(`Added product: ${productData.name}`);
    }
    
    console.log('All sample products added successfully!');
  } catch (error) {
    console.error('Error adding sample products:', error);
  } finally {
    // Close the database connection
    await sequelize.close();
  }
}

// Run the function
addSampleProducts();
