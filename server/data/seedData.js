const bcrypt = require('bcryptjs');

// Sample users for seeding
/** @type {Array<import('../models/User').UserCreationAttributes>} */
const users = [
  {
    name: 'Demo Customer',
    email: 'demo@customer.com',
    password: 'password123',
    phone: '9876543210',
    address: {
      street: '123 Main Street',
      area: 'Gandhi Nagar',
      city: 'Madanapalle',
      state: 'Andhra Pradesh',
      pincode: '517325'
    },
    /** @type {'customer'} */
    role: 'customer',
    isVerified: true
  },
  {
    name: 'Admin User',
    email: 'admin@freshmart.com',
    password: 'admin123',
    phone: '9876543211',
    address: {
      street: '456 Market Road',
      area: 'Commercial Area',
      city: 'Madanapalle',
      state: 'Andhra Pradesh',
      pincode: '517325'
    },
    /** @type {'admin'} */
    role: 'admin',
    isVerified: true
  },
  {
    name: 'Delivery Person',
    email: 'delivery@freshmart.com',
    password: 'delivery123',
    phone: '9876543212',
    address: {
      street: '789 Service Road',
      area: 'Transport Nagar',
      city: 'Madanapalle',
      state: 'Andhra Pradesh',
      pincode: '517325'
    },
    /** @type {'delivery'} */
    role: 'delivery',
    isVerified: true
  }
];

// Sample products for seeding
const products = [
  // Vegetables
  {
    name: 'Fresh Tomatoes',
    description: 'Juicy red tomatoes perfect for cooking and salads. Grown locally in Madanapalle farms.',
    category: 'vegetables',
    subcategory: 'Nightshades',
    price: 40,
    unit: 'kg',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1546470427-227e1c725b5d?w=400&h=400&fit=crop',
        alt: 'Fresh red tomatoes'
      }
    ],
    stock: {
      quantity: 100,
      threshold: 10
    },
    freshness: {
      harvestDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      expiryDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000), // 6 days from now
      shelfLife: 7,
      freshnessTips: 'Store in cool, dry place. Refrigerate for longer freshness.'
    },
    farm: {
      name: 'Ravi Farm',
      location: 'Madanapalle Rural',
      distance: 5,
      organic: false,
      certification: 'GAP Certified'
    },
    nutritionalInfo: {
      calories: 18,
      protein: 0.9,
      carbs: 3.9,
      fiber: 1.2,
      vitamins: ['Vitamin C', 'Vitamin K', 'Folate']
    },
    tags: ['fresh', 'local', 'cooking', 'salad'],
    seasonal: false,
    bestSeller: true,
    discount: {
      percentage: 0,
      validUntil: null
    },
    ratings: {
      average: 4.5,
      count: 25
    },
    isActive: true
  },
  {
    name: 'Organic Spinach',
    description: 'Fresh organic spinach leaves, rich in iron and vitamins. Perfect for healthy meals.',
    category: 'vegetables',
    subcategory: 'Leafy Greens',
    price: 60,
    unit: 'bundle',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=400&fit=crop',
        alt: 'Fresh organic spinach'
      }
    ],
    stock: {
      quantity: 50,
      threshold: 5
    },
    freshness: {
      harvestDate: new Date(),
      expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      shelfLife: 3,
      freshnessTips: 'Wash before use. Store in refrigerator wrapped in damp cloth.'
    },
    farm: {
      name: 'Green Valley Organic Farm',
      location: 'Madanapalle Hills',
      distance: 8,
      organic: true,
      certification: 'Organic India Certified'
    },
    nutritionalInfo: {
      calories: 23,
      protein: 2.9,
      carbs: 3.6,
      fiber: 2.2,
      vitamins: ['Vitamin A', 'Vitamin C', 'Vitamin K', 'Iron', 'Folate']
    },
    tags: ['organic', 'leafy', 'healthy', 'iron-rich'],
    seasonal: false,
    bestSeller: false,
    discount: {
      percentage: 10,
      validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    },
    ratings: {
      average: 4.8,
      count: 18
    },
    isActive: true
  },
  {
    name: 'Fresh Carrots',
    description: 'Sweet and crunchy carrots, perfect for snacking and cooking. Rich in beta-carotene.',
    category: 'vegetables',
    subcategory: 'Root Vegetables',
    price: 35,
    unit: 'kg',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&h=400&fit=crop',
        alt: 'Fresh orange carrots'
      }
    ],
    stock: {
      quantity: 80,
      threshold: 15
    },
    freshness: {
      harvestDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      expiryDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000), // 12 days from now
      shelfLife: 14,
      freshnessTips: 'Remove green tops before storing. Keep in cool, humid place.'
    },
    farm: {
      name: 'Sunshine Farm',
      location: 'Madanapalle Valley',
      distance: 3,
      organic: false,
      certification: 'Good Agricultural Practices'
    },
    nutritionalInfo: {
      calories: 41,
      protein: 0.9,
      carbs: 9.6,
      fiber: 2.8,
      vitamins: ['Vitamin A', 'Vitamin K', 'Potassium']
    },
    tags: ['sweet', 'crunchy', 'beta-carotene', 'snacking'],
    seasonal: false,
    bestSeller: true,
    discount: {
      percentage: 0,
      validUntil: null
    },
    ratings: {
      average: 4.3,
      count: 32
    },
    isActive: true
  },

  // Fruits
  {
    name: 'Fresh Apples',
    description: 'Crisp and sweet apples, perfect for snacking and desserts. Imported quality at local prices.',
    category: 'fruits',
    subcategory: 'Tree Fruits',
    price: 120,
    unit: 'kg',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&h=400&fit=crop',
        alt: 'Fresh red apples'
      }
    ],
    stock: {
      quantity: 60,
      threshold: 10
    },
    freshness: {
      harvestDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      expiryDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000), // 25 days from now
      shelfLife: 30,
      freshnessTips: 'Store in refrigerator for longer freshness. Wash before eating.'
    },
    farm: {
      name: 'Hill Station Orchards',
      location: 'Nearby Hill Station',
      distance: 25,
      organic: false,
      certification: 'Premium Quality'
    },
    nutritionalInfo: {
      calories: 52,
      protein: 0.3,
      carbs: 14,
      fiber: 2.4,
      vitamins: ['Vitamin C', 'Potassium', 'Antioxidants']
    },
    tags: ['crisp', 'sweet', 'healthy', 'snacking'],
    seasonal: false,
    bestSeller: true,
    discount: {
      percentage: 5,
      validUntil: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
    },
    ratings: {
      average: 4.6,
      count: 45
    },
    isActive: true
  },
  {
    name: 'Seasonal Mangoes',
    description: 'Sweet and juicy seasonal mangoes. Limited time availability during mango season.',
    category: 'fruits',
    subcategory: 'Tropical Fruits',
    price: 80,
    unit: 'kg',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&h=400&fit=crop',
        alt: 'Fresh yellow mangoes'
      }
    ],
    stock: {
      quantity: 40,
      threshold: 8
    },
    freshness: {
      harvestDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      expiryDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), // 4 days from now
      shelfLife: 5,
      freshnessTips: 'Ripen at room temperature. Refrigerate once ripe.'
    },
    farm: {
      name: 'Tropical Fruit Gardens',
      location: 'Madanapalle Outskirts',
      distance: 12,
      organic: false,
      certification: 'Seasonal Specialty'
    },
    nutritionalInfo: {
      calories: 60,
      protein: 0.8,
      carbs: 15,
      fiber: 1.6,
      vitamins: ['Vitamin A', 'Vitamin C', 'Folate']
    },
    tags: ['seasonal', 'sweet', 'juicy', 'tropical'],
    seasonal: true,
    bestSeller: false,
    discount: {
      percentage: 15,
      validUntil: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
    },
    ratings: {
      average: 4.9,
      count: 28
    },
    isActive: true
  },

  // Dairy
  {
    name: 'Fresh Milk',
    description: 'Pure and fresh milk from local dairy farms. Rich in calcium and proteins.',
    category: 'dairy',
    subcategory: 'Milk Products',
    price: 25,
    unit: 'liter',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=400&fit=crop',
        alt: 'Fresh milk in glass'
      }
    ],
    stock: {
      quantity: 200,
      threshold: 20
    },
    freshness: {
      harvestDate: new Date(),
      expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      shelfLife: 2,
      freshnessTips: 'Keep refrigerated at all times. Consume within 2 days of opening.'
    },
    farm: {
      name: 'Local Dairy Cooperative',
      location: 'Madanapalle Dairy Farm',
      distance: 2,
      organic: false,
      certification: 'FSSAI Approved'
    },
    nutritionalInfo: {
      calories: 42,
      protein: 3.4,
      carbs: 5,
      fiber: 0,
      vitamins: ['Calcium', 'Vitamin D', 'Protein', 'Vitamin B12']
    },
    tags: ['fresh', 'calcium', 'protein', 'daily-need'],
    seasonal: false,
    bestSeller: true,
    discount: {
      percentage: 0,
      validUntil: null
    },
    ratings: {
      average: 4.7,
      count: 67
    },
    isActive: true
  },
  {
    name: 'Organic Yogurt',
    description: 'Creamy organic yogurt made from pure organic milk. Rich in probiotics and calcium.',
    category: 'dairy',
    subcategory: 'Fermented Products',
    price: 45,
    unit: 'piece',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1571212515416-cd2c2d4c2d8f?w=400&h=400&fit=crop',
        alt: 'Organic yogurt cup'
      }
    ],
    stock: {
      quantity: 30,
      threshold: 5
    },
    freshness: {
      harvestDate: new Date(),
      expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
      shelfLife: 5,
      freshnessTips: 'Keep refrigerated. Do not freeze. Consume before expiry date.'
    },
    farm: {
      name: 'Organic Dairy Co-op',
      location: 'Madanapalle Organic Farm',
      distance: 6,
      organic: true,
      certification: 'Organic Certified'
    },
    nutritionalInfo: {
      calories: 59,
      protein: 10,
      carbs: 3.6,
      fiber: 0,
      vitamins: ['Probiotics', 'Calcium', 'Protein', 'Vitamin B12']
    },
    tags: ['organic', 'probiotics', 'healthy', 'creamy'],
    seasonal: false,
    bestSeller: false,
    discount: {
      percentage: 8,
      validUntil: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000)
    },
    ratings: {
      average: 4.4,
      count: 22
    },
    isActive: true
  },

  // More Vegetables
  {
    name: 'Fresh Onions',
    description: 'Premium quality onions, perfect for cooking. Essential ingredient for Indian cuisine.',
    category: 'vegetables',
    subcategory: 'Root Vegetables',
    price: 30,
    unit: 'kg',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&h=400&fit=crop',
        alt: 'Fresh onions'
      }
    ],
    stock: {
      quantity: 120,
      threshold: 20
    },
    freshness: {
      harvestDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      expiryDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      shelfLife: 25,
      freshnessTips: 'Store in cool, dry place. Keep away from potatoes.'
    },
    farm: {
      name: 'Valley Farm',
      location: 'Madanapalle Rural',
      distance: 7,
      organic: false,
      certification: 'Quality Assured'
    },
    nutritionalInfo: {
      calories: 40,
      protein: 1.1,
      carbs: 9.3,
      fiber: 1.7,
      vitamins: ['Vitamin C', 'Folate', 'Potassium']
    },
    tags: ['cooking', 'essential', 'indian-cuisine'],
    seasonal: false,
    bestSeller: true,
    discount: {
      percentage: 0,
      validUntil: null
    },
    ratings: {
      average: 4.2,
      count: 89
    },
    isActive: true
  },

  {
    name: 'Green Bell Peppers',
    description: 'Crisp and colorful bell peppers, perfect for salads and stir-fries.',
    category: 'vegetables',
    subcategory: 'Nightshades',
    price: 80,
    unit: 'kg',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&h=400&fit=crop',
        alt: 'Green bell peppers'
      }
    ],
    stock: {
      quantity: 45,
      threshold: 8
    },
    freshness: {
      harvestDate: new Date(),
      expiryDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
      shelfLife: 8,
      freshnessTips: 'Refrigerate for longer freshness. Use within a week.'
    },
    farm: {
      name: 'Green Valley Farm',
      location: 'Madanapalle Hills',
      distance: 6,
      organic: true,
      certification: 'Organic Certified'
    },
    nutritionalInfo: {
      calories: 31,
      protein: 1,
      carbs: 7,
      fiber: 2.5,
      vitamins: ['Vitamin C', 'Vitamin A', 'Folate']
    },
    tags: ['colorful', 'salad', 'stir-fry', 'vitamin-c'],
    seasonal: false,
    bestSeller: false,
    discount: {
      percentage: 12,
      validUntil: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
    },
    ratings: {
      average: 4.6,
      count: 34
    },
    isActive: true
  },

  // More Fruits
  {
    name: 'Fresh Bananas',
    description: 'Sweet and nutritious bananas, perfect for breakfast and snacking.',
    category: 'fruits',
    subcategory: 'Tropical Fruits',
    price: 50,
    unit: 'dozen',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=400&fit=crop',
        alt: 'Fresh bananas'
      }
    ],
    stock: {
      quantity: 80,
      threshold: 15
    },
    freshness: {
      harvestDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      shelfLife: 7,
      freshnessTips: 'Ripen at room temperature. Refrigerate when ripe.'
    },
    farm: {
      name: 'Tropical Gardens',
      location: 'Madanapalle Valley',
      distance: 4,
      organic: false,
      certification: 'Premium Quality'
    },
    nutritionalInfo: {
      calories: 89,
      protein: 1.1,
      carbs: 23,
      fiber: 2.6,
      vitamins: ['Potassium', 'Vitamin B6', 'Vitamin C']
    },
    tags: ['sweet', 'breakfast', 'energy', 'potassium'],
    seasonal: false,
    bestSeller: true,
    discount: {
      percentage: 0,
      validUntil: null
    },
    ratings: {
      average: 4.4,
      count: 156
    },
    isActive: true
  },

  {
    name: 'Orange Oranges',
    description: 'Juicy and vitamin C rich oranges, perfect for fresh juice and snacking.',
    category: 'fruits',
    subcategory: 'Citrus Fruits',
    price: 90,
    unit: 'kg',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=400&h=400&fit=crop',
        alt: 'Fresh oranges'
      }
    ],
    stock: {
      quantity: 65,
      threshold: 12
    },
    freshness: {
      harvestDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      shelfLife: 16,
      freshnessTips: 'Store in cool place. Best consumed fresh.'
    },
    farm: {
      name: 'Citrus Grove',
      location: 'Nearby Hills',
      distance: 15,
      organic: false,
      certification: 'Fresh Guarantee'
    },
    nutritionalInfo: {
      calories: 47,
      protein: 0.9,
      carbs: 12,
      fiber: 2.4,
      vitamins: ['Vitamin C', 'Folate', 'Calcium']
    },
    tags: ['juicy', 'vitamin-c', 'citrus', 'fresh-juice'],
    seasonal: true,
    bestSeller: false,
    discount: {
      percentage: 8,
      validUntil: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
    },
    ratings: {
      average: 4.3,
      count: 67
    },
    isActive: true
  },

  // More Dairy
  {
    name: 'Fresh Paneer',
    description: 'Soft and fresh paneer made from pure milk. Perfect for Indian dishes.',
    category: 'dairy',
    subcategory: 'Cheese Products',
    price: 120,
    unit: 'piece',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=400&fit=crop',
        alt: 'Fresh paneer'
      }
    ],
    stock: {
      quantity: 25,
      threshold: 5
    },
    freshness: {
      harvestDate: new Date(),
      expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      shelfLife: 3,
      freshnessTips: 'Keep refrigerated. Use within 3 days of opening.'
    },
    farm: {
      name: 'Pure Dairy Co-op',
      location: 'Madanapalle Dairy',
      distance: 3,
      organic: false,
      certification: 'FSSAI Approved'
    },
    nutritionalInfo: {
      calories: 265,
      protein: 18.3,
      carbs: 1.2,
      fiber: 0,
      vitamins: ['Protein', 'Calcium', 'Phosphorus']
    },
    tags: ['fresh', 'protein', 'indian-cooking', 'calcium'],
    seasonal: false,
    bestSeller: true,
    discount: {
      percentage: 0,
      validUntil: null
    },
    ratings: {
      average: 4.7,
      count: 43
    },
    isActive: true
  },

  // Herbs Category
  {
    name: 'Fresh Coriander',
    description: 'Aromatic fresh coriander leaves, essential for Indian cooking and garnishing.',
    category: 'herbs',
    subcategory: 'Fresh Herbs',
    price: 20,
    unit: 'bundle',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1583119022894-0b0c2d7b7c8a?w=400&h=400&fit=crop',
        alt: 'Fresh coriander'
      }
    ],
    stock: {
      quantity: 40,
      threshold: 8
    },
    freshness: {
      harvestDate: new Date(),
      expiryDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      shelfLife: 4,
      freshnessTips: 'Wrap in damp cloth and refrigerate. Use within 4 days.'
    },
    farm: {
      name: 'Herb Garden',
      location: 'Madanapalle Local',
      distance: 2,
      organic: true,
      certification: 'Organic Certified'
    },
    nutritionalInfo: {
      calories: 23,
      protein: 2.1,
      carbs: 3.7,
      fiber: 2.8,
      vitamins: ['Vitamin A', 'Vitamin C', 'Vitamin K']
    },
    tags: ['aromatic', 'garnish', 'indian-cooking', 'fresh-herbs'],
    seasonal: false,
    bestSeller: true,
    discount: {
      percentage: 0,
      validUntil: null
    },
    ratings: {
      average: 4.5,
      count: 78
    },
    isActive: true
  }
];

module.exports = {
  users,
  products
};
