const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
let authToken = '';
let adminToken = '';

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  cyan: '\x1b[36m'
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function logSuccess(message) {
  log(`✅ ${message}`, colors.green);
}

function logError(message) {
  log(`❌ ${message}`, colors.red);
}

function logInfo(message) {
  log(`ℹ️  ${message}`, colors.blue);
}

function logWarning(message) {
  log(`⚠️  ${message}`, colors.yellow);
}

async function testEndpoint(method, endpoint, data = null, headers = {}, expectStatus = 200) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    
    if (response.status === expectStatus) {
      logSuccess(`${method.toUpperCase()} ${endpoint} - Status: ${response.status}`);
      return { success: true, data: response.data, status: response.status };
    } else {
      logWarning(`${method.toUpperCase()} ${endpoint} - Expected: ${expectStatus}, Got: ${response.status}`);
      return { success: false, data: response.data, status: response.status };
    }
  } catch (error) {
    if (error.response) {
      logError(`${method.toUpperCase()} ${endpoint} - Status: ${error.response.status}, Error: ${JSON.stringify(error.response.data)}`);
      return { success: false, data: error.response.data, status: error.response.status };
    } else {
      logError(`${method.toUpperCase()} ${endpoint} - Network Error: ${error.message}`);
      return { success: false, error: error.message };
    }
  }
}

async function runTests() {
  log('\n🚀 Starting API Endpoint Tests\n', colors.cyan);

  // Test 1: Health Check
  log('=== HEALTH CHECK ===', colors.yellow);
  await testEndpoint('get', '/health');

  // Test 2: Authentication Endpoints
  log('\n=== AUTHENTICATION TESTS ===', colors.yellow);
  
  // Register a new user
  const registerData = {
    name: 'Test User',
    email: `test${Date.now()}@example.com`,
    password: 'Test@123'
  };
  
  const registerResult = await testEndpoint('post', '/auth/register', registerData, {}, 201);
  
  // Login with the registered user
  const loginData = {
    email: registerData.email,
    password: registerData.password
  };
  
  const loginResult = await testEndpoint('post', '/auth/login', loginData);
  if (loginResult.success && loginResult.data.data && loginResult.data.data.token) {
    authToken = loginResult.data.data.token;
    logInfo(`Auth token obtained: ${authToken.substring(0, 20)}...`);
  }

  // Test getting user profile
  if (authToken) {
    await testEndpoint('get', '/auth/me', null, { 'Authorization': `Bearer ${authToken}` });
  }

  // Test 3: Product Endpoints
  log('\n=== PRODUCT TESTS ===', colors.yellow);
  
  // Get all products
  await testEndpoint('get', '/products');
  
  // Get products with filters
  await testEndpoint('get', '/products?category=fruits&limit=5');
  await testEndpoint('get', '/products?minPrice=1&maxPrice=10');
  await testEndpoint('get', '/products?search=apple');
  
  // Get categories
  await testEndpoint('get', '/products/categories');
  
  // Get featured products
  await testEndpoint('get', '/products/featured');

  // Test 4: Cart Endpoints (if authenticated)
  if (authToken) {
    log('\n=== CART TESTS ===', colors.yellow);
    
    // Get cart
    await testEndpoint('get', '/cart', null, { 'Authorization': `Bearer ${authToken}` });
    
    // Add item to cart (we'll need a product ID first)
    const productsResult = await testEndpoint('get', '/products?limit=1');
    if (productsResult.success && productsResult.data.data.products.length > 0) {
      const productId = productsResult.data.data.products[0].id;
      
      await testEndpoint('post', '/cart/add', {
        productId: productId,
        quantity: 2,
        weight: '1kg'
      }, { 'Authorization': `Bearer ${authToken}` });
      
      // Get cart again to see the added item
      await testEndpoint('get', '/cart', null, { 'Authorization': `Bearer ${authToken}` });
      
      // Update cart item
      await testEndpoint('put', `/cart/update/${productId}`, {
        quantity: 3
      }, { 'Authorization': `Bearer ${authToken}` });
      
      // Remove item from cart
      await testEndpoint('delete', `/cart/remove/${productId}`, null, { 'Authorization': `Bearer ${authToken}` });
    }
  }

  // Test 5: Wishlist Endpoints (if authenticated)
  if (authToken) {
    log('\n=== WISHLIST TESTS ===', colors.yellow);
    
    // Get wishlist
    await testEndpoint('get', '/wishlist', null, { 'Authorization': `Bearer ${authToken}` });
    
    // Add item to wishlist
    const productsResult = await testEndpoint('get', '/products?limit=1');
    if (productsResult.success && productsResult.data.data.products.length > 0) {
      const productId = productsResult.data.data.products[0].id;
      
      await testEndpoint('post', '/wishlist/add', {
        productId: productId
      }, { 'Authorization': `Bearer ${authToken}` });
      
      // Get wishlist again
      await testEndpoint('get', '/wishlist', null, { 'Authorization': `Bearer ${authToken}` });
      
      // Remove from wishlist
      await testEndpoint('delete', `/wishlist/remove/${productId}`, null, { 'Authorization': `Bearer ${authToken}` });
    }
  }

  // Test 6: Order Endpoints (if authenticated)
  if (authToken) {
    log('\n=== ORDER TESTS ===', colors.yellow);
    
    // Get orders
    await testEndpoint('get', '/orders', null, { 'Authorization': `Bearer ${authToken}` });
  }

  // Test 7: Admin Endpoints (create admin user first)
  log('\n=== ADMIN TESTS ===', colors.yellow);
  
  // Try to create a product without admin rights (should fail)
  await testEndpoint('post', '/products', {
    name: 'Test Product',
    description: 'Test Description',
    category: 'fruits',
    subcategory: 'citrus',
    price: 5.99,
    unit: 'kg',
    stock: { quantity: 10 },
    farm: { name: 'Test Farm', location: 'Test Location', organic: true }
  }, { 'Authorization': `Bearer ${authToken}` }, 403);

  log('\n🎉 API Endpoint Tests Completed!\n', colors.cyan);
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logError(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
});

// Run the tests
runTests().catch(error => {
  logError(`Test suite failed: ${error.message}`);
  process.exit(1);
});
