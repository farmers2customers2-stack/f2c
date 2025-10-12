const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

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

async function runProductTests() {
  log('\n🛍️ Starting Product Tests\n', colors.cyan);

  // Test 1: Get all products
  log('=== BASIC PRODUCT ENDPOINTS ===', colors.yellow);
  await testEndpoint('get', '/products');
  
  // Test 2: Get products with pagination
  await testEndpoint('get', '/products?page=1&limit=5');
  
  // Test 3: Get products by category
  await testEndpoint('get', '/products?category=fruits');
  await testEndpoint('get', '/products?category=vegetables');
  await testEndpoint('get', '/products?category=dairy');

  // Test 4: Get products with price filters
  await testEndpoint('get', '/products?minPrice=10&maxPrice=100');
  await testEndpoint('get', '/products?minPrice=50');

  // Test 5: Get products with special filters
  await testEndpoint('get', '/products?organic=true');
  await testEndpoint('get', '/products?bestSeller=true');
  await testEndpoint('get', '/products?seasonal=true');
  await testEndpoint('get', '/products?inStock=true');

  // Test 6: Search functionality
  log('\n=== SEARCH FUNCTIONALITY ===', colors.yellow);
  await testEndpoint('get', '/products?search=apple');
  await testEndpoint('get', '/products?search=tomato');
  await testEndpoint('get', '/products?search=milk');
  await testEndpoint('get', '/products?search=organic');

  // Test 7: Sorting
  log('\n=== SORTING TESTS ===', colors.yellow);
  await testEndpoint('get', '/products?sortBy=name&sortOrder=asc');
  await testEndpoint('get', '/products?sortBy=price&sortOrder=desc');
  await testEndpoint('get', '/products?sortBy=createdAt&sortOrder=desc');

  // Test 8: Combined filters
  log('\n=== COMBINED FILTERS ===', colors.yellow);
  await testEndpoint('get', '/products?category=fruits&organic=true&sortBy=price&sortOrder=asc');
  await testEndpoint('get', '/products?minPrice=20&maxPrice=80&inStock=true');
  await testEndpoint('get', '/products?search=red&category=fruits&bestSeller=true');

  // Test 9: Get categories
  log('\n=== CATEGORY ENDPOINTS ===', colors.yellow);
  await testEndpoint('get', '/products/categories');

  // Test 10: Get featured products
  log('\n=== FEATURED PRODUCTS ===', colors.yellow);
  await testEndpoint('get', '/products/featured');

  // Test 11: Get single product (if products exist)
  log('\n=== SINGLE PRODUCT ===', colors.yellow);
  const productsResult = await testEndpoint('get', '/products?limit=1');
  if (productsResult.success && productsResult.data.data.products.length > 0) {
    const productId = productsResult.data.data.products[0].id;
    await testEndpoint('get', `/products/${productId}`);
  }

  // Test 12: Invalid product ID
  await testEndpoint('get', '/products/invalid-id', null, {}, 404);
  await testEndpoint('get', '/products/999999', null, {}, 404);

  // Test 13: Invalid query parameters
  log('\n=== INVALID PARAMETERS ===', colors.yellow);
  await testEndpoint('get', '/products?page=0', null, {}, 400);
  await testEndpoint('get', '/products?limit=100', null, {}, 400);
  await testEndpoint('get', '/products?minPrice=-1', null, {}, 400);
  await testEndpoint('get', '/products?sortBy=invalid', null, {}, 400);

  log('\n🎉 Product Tests Completed!\n', colors.cyan);
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logError(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
});

// Run the tests
runProductTests().catch(error => {
  logError(`Product test suite failed: ${error.message}`);
  process.exit(1);
});
