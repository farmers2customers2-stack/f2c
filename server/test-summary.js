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

async function runSummaryTests() {
  log('\n📊 API Testing Summary Report\n', colors.cyan);

  let passed = 0;
  let failed = 0;
  let total = 0;

  // Test 1: Health Check
  log('=== HEALTH CHECK ===', colors.yellow);
  total++;
  const healthResult = await testEndpoint('get', '/health');
  if (healthResult.success) passed++; else failed++;

  // Test 2: Product Endpoints
  log('\n=== PRODUCT ENDPOINTS ===', colors.yellow);
  
  total++;
  const productsResult = await testEndpoint('get', '/products');
  if (productsResult.success) passed++; else failed++;

  total++;
  const searchResult = await testEndpoint('get', '/products?search=apple');
  if (searchResult.success) passed++; else failed++;

  total++;
  const categoriesResult = await testEndpoint('get', '/products/categories');
  if (categoriesResult.success) passed++; else failed++;

  total++;
  const featuredResult = await testEndpoint('get', '/products/featured');
  if (featuredResult.success) passed++; else failed++;

  // Test 3: Authentication (using existing demo user)
  log('\n=== AUTHENTICATION ===', colors.yellow);
  
  total++;
  const loginResult = await testEndpoint('post', '/auth/login', {
    identifier: 'customer@demo.com',
    password: 'Customer@123'
  });
  if (loginResult.success) passed++; else failed++;

  // Test 4: Admin Authentication
  log('\n=== ADMIN AUTHENTICATION ===', colors.yellow);
  
  total++;
  const adminResult = await testEndpoint('post', '/auth/login', {
    identifier: 'praveen@gmail.com',
    password: 'Praveen@18'
  });
  if (adminResult.success) passed++; else failed++;

  // Test 5: Other Endpoints
  log('\n=== OTHER ENDPOINTS ===', colors.yellow);
  
  total++;
  const bannersResult = await testEndpoint('get', '/banners/active');
  if (bannersResult.success) passed++; else failed++;

  total++;
  const combosResult = await testEndpoint('get', '/combos');
  if (combosResult.success) passed++; else failed++;

  total++;
  const offersResult = await testEndpoint('get', '/offers');
  if (offersResult.success) passed++; else failed++;

  // Summary
  log('\n📈 TEST SUMMARY', colors.cyan);
  log(`Total Tests: ${total}`, colors.blue);
  logSuccess(`Passed: ${passed}`);
  if (failed > 0) {
    logError(`Failed: ${failed}`);
  }
  
  const successRate = ((passed / total) * 100).toFixed(1);
  log(`Success Rate: ${successRate}%`, successRate >= 80 ? colors.green : colors.yellow);

  if (successRate >= 80) {
    log('\n🎉 API is working well! Most endpoints are functional.', colors.green);
  } else if (successRate >= 60) {
    log('\n⚠️  API has some issues but core functionality works.', colors.yellow);
  } else {
    log('\n❌ API has significant issues that need attention.', colors.red);
  }

  log('\n📋 RECOMMENDATIONS:', colors.cyan);
  if (failed > 0) {
    log('• Check server logs for detailed error information', colors.blue);
    log('• Verify database connectivity', colors.blue);
    log('• Ensure all required environment variables are set', colors.blue);
  }
  log('• Run individual test suites for detailed analysis', colors.blue);
  log('• Use Postman collection for manual testing', colors.blue);

  log('\n🔧 AVAILABLE TEST COMMANDS:', colors.cyan);
  log('• npm test - Run all tests', colors.blue);
  log('• npm run test:auth - Authentication tests', colors.blue);
  log('• npm run test:products - Product tests', colors.blue);
  log('• npm run test:admin - Admin tests', colors.blue);
  log('• npm run test:quick - Quick health check', colors.blue);
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logError(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
});

// Run the tests
runSummaryTests().catch(error => {
  logError(`Test summary failed: ${error.message}`);
  process.exit(1);
});
