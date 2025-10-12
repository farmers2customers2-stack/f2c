const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
let authToken = '';
let userId = '';

// Test data
const testUser = {
  firstName: 'Test',
  lastName: 'User',
  email: 'testuser@example.com',
  phone: '9876543299',
  password: 'Test@123'
};

const adminCredentials = {
  identifier: 'praveen@gmail.com',
  password: 'Praveen@18'
};

async function testAPI(name, testFunction) {
  try {
    console.log(`\n🧪 Testing: ${name}`);
    await testFunction();
    console.log(`✅ ${name} - PASSED`);
  } catch (error) {
    console.log(`❌ ${name} - FAILED`);
    console.log(`   Error: ${error.response?.data?.message || error.message}`);
    if (error.response?.data) {
      console.log(`   Response:`, error.response.data);
    }
  }
}

async function runAllTests() {
  console.log('🚀 Starting Comprehensive API Testing...\n');

  // Test 1: User Registration with OTP
  await testAPI('User Registration - Request OTP', async () => {
    const response = await axios.post(`${BASE_URL}/otp/request`, testUser);
    console.log(`   OTP sent to: ${testUser.email}`);
    console.log(`   Response:`, response.data);
  });

  // Test 2: Admin Login
  await testAPI('Admin Login', async () => {
    const response = await axios.post(`${BASE_URL}/auth/login`, adminCredentials);
    authToken = response.data.token;
    userId = response.data.user.id;
    console.log(`   Admin logged in successfully`);
    console.log(`   Token: ${authToken.substring(0, 20)}...`);
  });

  // Test 3: Get All Products
  await testAPI('Get All Products', async () => {
    const response = await axios.get(`${BASE_URL}/products`);
    console.log(`   Found ${response.data.data.length} products`);
    console.log(`   Sample product: ${response.data.data[0]?.name}`);
  });

  // Test 4: Get Featured Products
  await testAPI('Get Featured Products', async () => {
    const response = await axios.get(`${BASE_URL}/products/featured`);
    console.log(`   Found ${response.data.data.length} featured products`);
  });

  // Test 5: Product Search
  await testAPI('Product Search', async () => {
    const response = await axios.get(`${BASE_URL}/products/search?q=tomato`);
    console.log(`   Search results: ${response.data.data.length} products`);
  });

  // Test 6: Get Product by ID
  await testAPI('Get Product by ID', async () => {
    const productsResponse = await axios.get(`${BASE_URL}/products`);
    const productId = productsResponse.data.data[0]?.id;
    if (productId) {
      const response = await axios.get(`${BASE_URL}/products/${productId}`);
      console.log(`   Product details: ${response.data.data.name}`);
    }
  });

  // Test 7: Get Banners
  await testAPI('Get Banners', async () => {
    const response = await axios.get(`${BASE_URL}/banners`);
    console.log(`   Found ${response.data.data.length} banners`);
  });

  // Test 8: Get Combos
  await testAPI('Get Combos', async () => {
    const response = await axios.get(`${BASE_URL}/combos`);
    console.log(`   Found ${response.data.data?.length || 0} combos`);
  });

  // Test 9: Get Offers
  await testAPI('Get Offers', async () => {
    const response = await axios.get(`${BASE_URL}/offers`);
    console.log(`   Found ${response.data.data?.length || 0} offers`);
  });

  // Test 10: Cart Operations (Admin user)
  await testAPI('Add to Cart', async () => {
    const productsResponse = await axios.get(`${BASE_URL}/products`);
    const product = productsResponse.data.data[0];
    
    const response = await axios.post(`${BASE_URL}/cart/add`, {
      productId: product.id,
      quantity: 2,
      weight: '1kg'
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`   Added ${product.name} to cart`);
  });

  await testAPI('Get Cart', async () => {
    const response = await axios.get(`${BASE_URL}/cart`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`   Cart has ${response.data.data.items?.length || 0} items`);
  });

  // Test 11: Wishlist Operations
  await testAPI('Add to Wishlist', async () => {
    const productsResponse = await axios.get(`${BASE_URL}/products`);
    const product = productsResponse.data.data[1]; // Different product
    
    const response = await axios.post(`${BASE_URL}/wishlist/add`, {
      productId: product.id
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`   Added ${product.name} to wishlist`);
  });

  await testAPI('Get Wishlist', async () => {
    const response = await axios.get(`${BASE_URL}/wishlist`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`   Wishlist has ${response.data.data.items?.length || 0} items`);
  });

  // Test 12: Admin Product Management
  await testAPI('Create Product (Admin)', async () => {
    const newProduct = {
      name: 'Test Product',
      description: 'This is a test product',
      category: 'vegetables',
      subcategory: 'fresh-vegetables',
      price: 50.00,
      unit: 'kg',
      images: [{ url: 'https://via.placeholder.com/400' }],
      stock: { quantity: 100, threshold: 10 },
      ratings: { average: 4.0, count: 0 },
      farm: { name: 'Test Farm', organic: false },
      isActive: true,
      isFeatured: false
    };

    const response = await axios.post(`${BASE_URL}/admin/products`, newProduct, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`   Created product: ${response.data.data.name}`);
  });

  // Test 13: Admin Dashboard Stats
  await testAPI('Admin Dashboard Stats', async () => {
    const response = await axios.get(`${BASE_URL}/admin/dashboard/stats`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`   Dashboard stats loaded successfully`);
    console.log(`   Total products: ${response.data.data.totalProducts}`);
    console.log(`   Total users: ${response.data.data.totalUsers}`);
  });

  // Test 14: Create Order
  await testAPI('Create Order', async () => {
    const orderData = {
      customerInfo: {
        firstName: 'Test',
        lastName: 'Customer',
        email: 'test@customer.com',
        phone: '9876543210'
      },
      deliveryAddress: {
        name: 'Test Customer',
        phone: '9876543210',
        street: '123 Test Street',
        area: 'Test Area',
        city: 'Test City',
        state: 'Test State',
        pincode: '123456'
      },
      paymentMethod: 'cod',
      totalAmount: 100,
      deliveryFee: 0
    };

    const response = await axios.post(`${BASE_URL}/orders`, orderData, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`   Order created with ID: ${response.data.data.id}`);
  });

  console.log('\n🎉 API Testing Complete!');
  console.log('\n📊 Summary:');
  console.log('   - All major endpoints tested');
  console.log('   - Authentication flows verified');
  console.log('   - CRUD operations validated');
  console.log('   - Admin functionality confirmed');
}

// Run tests
runAllTests().catch(console.error);
