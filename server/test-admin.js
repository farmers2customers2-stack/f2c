const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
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

async function runAdminTests() {
  log('\n👑 Starting Admin Tests\n', colors.cyan);

  // Test 1: Login as admin (using demo admin credentials)
  log('=== ADMIN LOGIN ===', colors.yellow);
  const adminLoginData = {
    identifier: 'praveen@gmail.com',
    password: 'Praveen@18'
  };
  
  const loginResult = await testEndpoint('post', '/auth/login', adminLoginData);
  if (loginResult.success && loginResult.data.data && loginResult.data.data.token) {
    adminToken = loginResult.data.data.token;
    logInfo(`Admin token obtained: ${adminToken.substring(0, 20)}...`);
  }

  if (!adminToken) {
    logWarning('Could not obtain admin token. Some tests will be skipped.');
    return;
  }

  const authHeaders = { 'Authorization': `Bearer ${adminToken}` };

  // Test 2: Create a new product
  log('\n=== PRODUCT CREATION ===', colors.yellow);
  const newProduct = {
    name: 'Test Organic Apple',
    description: 'Fresh organic apples from local farm',
    category: 'fruits',
    subcategory: 'citrus',
    price: 45.00,
    unit: 'kg',
    stock: { 
      quantity: 25, 
      threshold: 5 
    },
    farm: { 
      name: 'Test Organic Farm', 
      location: 'Test Location', 
      organic: true 
    },
    isActive: true,
    isFeatured: false,
    bestSeller: false,
    seasonal: false
  };

  const createResult = await testEndpoint('post', '/products', newProduct, authHeaders, 201);
  let createdProductId = null;
  
  if (createResult.success && createResult.data.data && createResult.data.data.product) {
    createdProductId = createResult.data.data.product.id;
    logInfo(`Created product with ID: ${createdProductId}`);
  }

  // Test 3: Update the created product
  if (createdProductId) {
    log('\n=== PRODUCT UPDATE ===', colors.yellow);
    const updateData = {
      name: 'Updated Test Organic Apple',
      price: 50.00,
      bestSeller: true
    };
    
    await testEndpoint('put', `/products/${createdProductId}`, updateData, authHeaders);
  }

  // Test 4: Get all products (admin view)
  log('\n=== ADMIN PRODUCT LIST ===', colors.yellow);
  await testEndpoint('get', '/products', null, authHeaders);

  // Test 5: Test admin system endpoints
  log('\n=== ADMIN SYSTEM ENDPOINTS ===', colors.yellow);
  await testEndpoint('get', '/admin/system/stats', null, authHeaders);
  await testEndpoint('get', '/admin/system/health', null, authHeaders);

  // Test 6: Test admin user management
  log('\n=== ADMIN USER MANAGEMENT ===', colors.yellow);
  await testEndpoint('get', '/admin/users', null, authHeaders);

  // Test 7: Test banners
  log('\n=== BANNER MANAGEMENT ===', colors.yellow);
  await testEndpoint('get', '/banners/active', null, authHeaders);

  // Test 8: Test content management
  log('\n=== CONTENT MANAGEMENT ===', colors.yellow);
  await testEndpoint('get', '/content', null, authHeaders);

  // Test 9: Test combos
  log('\n=== COMBO MANAGEMENT ===', colors.yellow);
  await testEndpoint('get', '/combos', null, authHeaders);

  // Test 10: Test offers
  log('\n=== OFFER MANAGEMENT ===', colors.yellow);
  await testEndpoint('get', '/offers', null, authHeaders);

  // Test 11: Test unauthorized access
  log('\n=== UNAUTHORIZED ACCESS TESTS ===', colors.yellow);
  await testEndpoint('post', '/products', newProduct, {}, 401); // No token
  await testEndpoint('put', `/products/${createdProductId || 1}`, updateData, {}, 401); // No token

  // Test 12: Clean up - delete the created product
  if (createdProductId) {
    log('\n=== CLEANUP ===', colors.yellow);
    await testEndpoint('delete', `/products/${createdProductId}`, null, authHeaders);
  }

  log('\n🎉 Admin Tests Completed!\n', colors.cyan);
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logError(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
});

// Run the tests
runAdminTests().catch(error => {
  logError(`Admin test suite failed: ${error.message}`);
  process.exit(1);
});
