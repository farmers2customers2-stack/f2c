const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
const CLIENT_URL = 'http://localhost:3000';

// Test results tracking
const testResults = {
  passed: 0,
  failed: 0,
  tests: []
};

// Test data
const testUser = {
  firstName: 'End2End',
  lastName: 'Tester',
  email: 'e2e@test.com',
  phone: '9876543299',
  password: 'Test@123'
};

const adminCredentials = {
  identifier: 'praveen@gmail.com',
  password: 'Praveen@18'
};

let authToken = '';
let userId = '';
let testProductId = '';
let testComboId = '';

async function testAPI(name, testFunction, category = 'API') {
  try {
    console.log(`\n🧪 Testing [${category}]: ${name}`);
    const startTime = Date.now();
    await testFunction();
    const duration = Date.now() - startTime;
    console.log(`✅ ${name} - PASSED (${duration}ms)`);
    testResults.passed++;
    testResults.tests.push({ name, status: 'PASSED', category, duration });
  } catch (error) {
    console.log(`❌ ${name} - FAILED`);
    console.log(`   Error: ${error.response?.data?.message || error.message}`);
    if (error.response?.data) {
      console.log(`   Response:`, error.response.data);
    }
    testResults.failed++;
    testResults.tests.push({ name, status: 'FAILED', category, error: error.message });
  }
}

async function runComprehensiveTests() {
  console.log('🚀 Starting Comprehensive End-to-End Testing...\n');
  console.log('📊 Testing all FreshMart functionality with real data\n');

  // ===== AUTHENTICATION TESTS =====
  console.log('\n🔐 === AUTHENTICATION TESTS ===');

  await testAPI('Admin Login', async () => {
    const response = await axios.post(`${BASE_URL}/auth/login`, adminCredentials);
    authToken = response.data.token;
    userId = response.data.user.id;
    console.log(`   Admin logged in: ${response.data.user.name}`);
    console.log(`   Role: ${response.data.user.role}`);
  }, 'AUTH');

  await testAPI('Get Current User Profile', async () => {
    const response = await axios.get(`${BASE_URL}/auth/profile`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`   Profile loaded: ${response.data.data.name}`);
  }, 'AUTH');

  // ===== PRODUCT MANAGEMENT TESTS =====
  console.log('\n🛍️ === PRODUCT MANAGEMENT TESTS ===');

  await testAPI('Get All Products', async () => {
    const response = await axios.get(`${BASE_URL}/products`);
    console.log(`   Found ${response.data.data.length} products`);
    if (response.data.data.length > 0) {
      testProductId = response.data.data[0].id;
      console.log(`   Sample product: ${response.data.data[0].name} (₹${response.data.data[0].price})`);
    }
  }, 'PRODUCTS');

  await testAPI('Get Featured Products', async () => {
    const response = await axios.get(`${BASE_URL}/products/featured`);
    console.log(`   Found ${response.data.data.length} featured products`);
  }, 'PRODUCTS');

  await testAPI('Product Search - Tomato', async () => {
    const response = await axios.get(`${BASE_URL}/products/search?q=tomato`);
    console.log(`   Search results: ${response.data.data.length} products`);
  }, 'PRODUCTS');

  await testAPI('Product Search - Hindi Term (aloo)', async () => {
    const response = await axios.get(`${BASE_URL}/products/search?q=aloo`);
    console.log(`   Hindi search results: ${response.data.data.length} products`);
  }, 'PRODUCTS');

  await testAPI('Get Product by ID', async () => {
    if (testProductId) {
      const response = await axios.get(`${BASE_URL}/products/${testProductId}`);
      console.log(`   Product details: ${response.data.data.name}`);
      console.log(`   Category: ${response.data.data.category}`);
      console.log(`   Stock: ${response.data.data.stock.quantity} ${response.data.data.unit}`);
    }
  }, 'PRODUCTS');

  await testAPI('Filter Products by Category', async () => {
    const response = await axios.get(`${BASE_URL}/products?category=vegetables`);
    console.log(`   Vegetables found: ${response.data.data.length} products`);
  }, 'PRODUCTS');

  await testAPI('Filter Products - Organic Only', async () => {
    const response = await axios.get(`${BASE_URL}/products?organic=true`);
    console.log(`   Organic products: ${response.data.data.length} products`);
  }, 'PRODUCTS');

  await testAPI('Filter Products - Best Sellers', async () => {
    const response = await axios.get(`${BASE_URL}/products?bestSeller=true`);
    console.log(`   Best sellers: ${response.data.data.length} products`);
  }, 'PRODUCTS');

  // ===== CART FUNCTIONALITY TESTS =====
  console.log('\n🛒 === CART FUNCTIONALITY TESTS ===');

  await testAPI('Add Product to Cart', async () => {
    if (testProductId) {
      const response = await axios.post(`${BASE_URL}/cart/add`, {
        productId: testProductId,
        quantity: 2,
        weight: '1kg'
      }, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      console.log(`   Added to cart successfully`);
    }
  }, 'CART');

  await testAPI('Get Cart Contents', async () => {
    const response = await axios.get(`${BASE_URL}/cart`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`   Cart items: ${response.data.data.items?.length || 0}`);
    if (response.data.data.items?.length > 0) {
      console.log(`   Total amount: ₹${response.data.data.totalAmount}`);
    }
  }, 'CART');

  await testAPI('Update Cart Item Quantity', async () => {
    if (testProductId) {
      const response = await axios.put(`${BASE_URL}/cart/update`, {
        productId: testProductId,
        quantity: 3
      }, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      console.log(`   Quantity updated to 3`);
    }
  }, 'CART');

  // ===== WISHLIST FUNCTIONALITY TESTS =====
  console.log('\n❤️ === WISHLIST FUNCTIONALITY TESTS ===');

  await testAPI('Add Product to Wishlist', async () => {
    if (testProductId) {
      const response = await axios.post(`${BASE_URL}/wishlist/add`, {
        productId: testProductId
      }, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      console.log(`   Added to wishlist successfully`);
    }
  }, 'WISHLIST');

  await testAPI('Get Wishlist Contents', async () => {
    const response = await axios.get(`${BASE_URL}/wishlist`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`   Wishlist items: ${response.data.data.items?.length || 0}`);
  }, 'WISHLIST');

  await testAPI('Remove from Wishlist', async () => {
    if (testProductId) {
      const response = await axios.delete(`${BASE_URL}/wishlist/remove/${testProductId}`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      console.log(`   Removed from wishlist successfully`);
    }
  }, 'WISHLIST');

  // ===== COMBOS & OFFERS TESTS =====
  console.log('\n🎁 === COMBOS & OFFERS TESTS ===');

  await testAPI('Get All Combos', async () => {
    const response = await axios.get(`${BASE_URL}/combos`);
    console.log(`   Found ${response.data.data?.length || 0} combos`);
    if (response.data.data?.length > 0) {
      testComboId = response.data.data[0].id;
      console.log(`   Sample combo: ${response.data.data[0].name} (₹${response.data.data[0].price})`);
    }
  }, 'COMBOS');

  await testAPI('Get All Offers', async () => {
    const response = await axios.get(`${BASE_URL}/offers`);
    console.log(`   Found ${response.data.data?.length || 0} offers`);
    if (response.data.data?.length > 0) {
      console.log(`   Sample offer: ${response.data.data[0].title}`);
    }
  }, 'COMBOS');

  // ===== ORDER MANAGEMENT TESTS =====
  console.log('\n📦 === ORDER MANAGEMENT TESTS ===');

  await testAPI('Create Test Order', async () => {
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
      totalAmount: 150,
      deliveryFee: 0
    };

    const response = await axios.post(`${BASE_URL}/orders`, orderData, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`   Order created with ID: ${response.data.data.id}`);
    console.log(`   Order status: ${response.data.data.status}`);
  }, 'ORDERS');

  await testAPI('Get User Orders', async () => {
    const response = await axios.get(`${BASE_URL}/orders`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`   Found ${response.data.data.length} orders`);
  }, 'ORDERS');

  // ===== ADMIN FUNCTIONALITY TESTS =====
  console.log('\n👨‍💼 === ADMIN FUNCTIONALITY TESTS ===');

  await testAPI('Admin Dashboard Stats', async () => {
    const response = await axios.get(`${BASE_URL}/admin/dashboard/stats`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`   Total products: ${response.data.data.totalProducts}`);
    console.log(`   Total users: ${response.data.data.totalUsers}`);
    console.log(`   Total orders: ${response.data.data.totalOrders}`);
    console.log(`   Total revenue: ₹${response.data.data.totalRevenue}`);
  }, 'ADMIN');

  await testAPI('Admin Get All Users', async () => {
    const response = await axios.get(`${BASE_URL}/admin/users`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`   Total users in system: ${response.data.data.length}`);
  }, 'ADMIN');

  await testAPI('Admin Get All Orders', async () => {
    const response = await axios.get(`${BASE_URL}/admin/orders`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`   Total orders in system: ${response.data.data.length}`);
  }, 'ADMIN');

  await testAPI('Create Test Product (Admin)', async () => {
    const newProduct = {
      name: 'E2E Test Product',
      description: 'This is an end-to-end test product',
      category: 'vegetables',
      subcategory: 'fresh-vegetables',
      price: 75.00,
      unit: 'kg',
      images: [{ url: 'https://via.placeholder.com/400' }],
      stock: { quantity: 50, threshold: 10 },
      ratings: { average: 4.0, count: 0 },
      farm: { name: 'Test Farm', organic: false },
      isActive: true,
      isFeatured: false,
      bestSeller: false,
      seasonal: false
    };

    const response = await axios.post(`${BASE_URL}/admin/products`, newProduct, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`   Created product: ${response.data.data.name} (ID: ${response.data.data.id})`);
  }, 'ADMIN');

  // ===== BANNER TESTS =====
  console.log('\n🎯 === BANNER & CONTENT TESTS ===');

  await testAPI('Get Active Banners', async () => {
    const response = await axios.get(`${BASE_URL}/banners`);
    console.log(`   Found ${response.data.data.length} active banners`);
    if (response.data.data.length > 0) {
      console.log(`   Sample banner: ${response.data.data[0].title}`);
    }
  }, 'CONTENT');

  // ===== PERFORMANCE & ERROR HANDLING TESTS =====
  console.log('\n⚡ === PERFORMANCE & ERROR HANDLING TESTS ===');

  await testAPI('Handle Invalid Product ID', async () => {
    try {
      await axios.get(`${BASE_URL}/products/invalid-id`);
    } catch (error) {
      if (error.response?.status === 404) {
        console.log(`   Correctly returned 404 for invalid product ID`);
        return;
      }
      throw error;
    }
    throw new Error('Should have returned 404 for invalid product ID');
  }, 'ERROR_HANDLING');

  await testAPI('Handle Unauthorized Access', async () => {
    try {
      await axios.get(`${BASE_URL}/admin/dashboard/stats`);
    } catch (error) {
      if (error.response?.status === 401) {
        console.log(`   Correctly returned 401 for unauthorized access`);
        return;
      }
      throw error;
    }
    throw new Error('Should have returned 401 for unauthorized access');
  }, 'ERROR_HANDLING');

  await testAPI('Handle Large Product Query', async () => {
    const response = await axios.get(`${BASE_URL}/products?limit=100`);
    console.log(`   Successfully handled large query: ${response.data.data.length} products`);
  }, 'PERFORMANCE');

  // ===== FINAL RESULTS =====
  console.log('\n\n🎉 === COMPREHENSIVE TEST RESULTS ===');
  console.log(`✅ Tests Passed: ${testResults.passed}`);
  console.log(`❌ Tests Failed: ${testResults.failed}`);
  console.log(`📊 Total Tests: ${testResults.passed + testResults.failed}`);
  console.log(`🎯 Success Rate: ${((testResults.passed / (testResults.passed + testResults.failed)) * 100).toFixed(1)}%`);

  // Group results by category
  const categories = {};
  testResults.tests.forEach(test => {
    if (!categories[test.category]) {
      categories[test.category] = { passed: 0, failed: 0 };
    }
    categories[test.category][test.status === 'PASSED' ? 'passed' : 'failed']++;
  });

  console.log('\n📋 Results by Category:');
  Object.entries(categories).forEach(([category, results]) => {
    const total = results.passed + results.failed;
    const rate = ((results.passed / total) * 100).toFixed(1);
    console.log(`   ${category}: ${results.passed}/${total} (${rate}%)`);
  });

  if (testResults.failed > 0) {
    console.log('\n❌ Failed Tests:');
    testResults.tests
      .filter(test => test.status === 'FAILED')
      .forEach(test => {
        console.log(`   - [${test.category}] ${test.name}: ${test.error}`);
      });
  }

  console.log('\n🔗 Application URLs:');
  console.log(`   Frontend: ${CLIENT_URL}`);
  console.log(`   API: ${BASE_URL}`);
  console.log(`   Admin Panel: ${CLIENT_URL}/admin`);

  console.log('\n✨ End-to-End Testing Complete!');
  
  if (testResults.failed === 0) {
    console.log('🎊 All tests passed! The application is working perfectly.');
  } else {
    console.log('⚠️  Some tests failed. Please review the issues above.');
  }
}

// Run comprehensive tests
runComprehensiveTests().catch(error => {
  console.error('\n💥 Test suite failed:', error);
  process.exit(1);
});
