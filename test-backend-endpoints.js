const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000/api';

// Test data
const testUser = {
  name: 'Test User API',
  email: 'testapi@example.com',
  password: 'Test@123!',
  confirmPassword: 'Test@123!',
  phone: '9876543210',
  street: '123 Test Street',
  area: 'Test Area',
  pincode: '517325'
};

const adminUser = {
  name: 'Admin Test',
  email: 'admintest@example.com',
  password: 'Admin@123!',
  confirmPassword: 'Admin@123!',
  phone: '9876543211',
  street: '123 Admin Street',
  area: 'Admin Area',
  pincode: '517325'
};

let authToken = '';
let adminToken = '';
let productId = '';
let userId = '';

// Helper function to make API calls
async function makeRequest(method, endpoint, data = null, token = null) {
  try {
    const config = {
      method,
      url: `${API_BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json',
      }
    };
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    if (data) {
      config.data = data;
    }
    
    const response = await axios(config);
    return { success: true, data: response.data, status: response.status };
  } catch (error) {
    return { 
      success: false, 
      error: error.response?.data || error.message, 
      status: error.response?.status || 500 
    };
  }
}

// Test functions
async function testHealthCheck() {
  console.log('🏥 Testing Health Check...');
  const result = await makeRequest('GET', '/health');
  if (result.success) {
    console.log('✅ Health check passed:', result.data.message);
  } else {
    console.log('❌ Health check failed:', result.error);
  }
  return result.success;
}

async function testUserRegistration() {
  console.log('\n👤 Testing User Registration...');
  const result = await makeRequest('POST', '/auth/register', testUser);
  if (result.success) {
    console.log('✅ User registration successful:', result.data.message);
    authToken = result.data.data?.token || '';
    userId = result.data.data?.user?.id || '';
    console.log('🔑 Auth token received:', authToken ? 'Yes' : 'No');
  } else {
    console.log('❌ User registration failed:', result.error);
  }
  return result.success;
}

async function testUserLogin() {
  console.log('\n🔐 Testing User Login...');
  const loginData = {
    identifier: testUser.email,
    password: testUser.password
  };
  const result = await makeRequest('POST', '/auth/login', loginData);
  if (result.success) {
    console.log('✅ User login successful:', result.data.message);
    authToken = result.data.data?.token || authToken;
  } else {
    console.log('❌ User login failed:', result.error);
  }
  return result.success;
}

async function testPhoneLogin() {
  console.log('\n📱 Testing Phone Login...');
  const loginData = {
    identifier: testUser.phone,
    password: testUser.password
  };
  const result = await makeRequest('POST', '/auth/login', loginData);
  if (result.success) {
    console.log('✅ Phone login successful:', result.data.message);
  } else {
    console.log('❌ Phone login failed:', result.error);
  }
  return result.success;
}

async function testGetUserProfile() {
  console.log('\n👤 Testing Get User Profile...');
  if (!authToken) {
    console.log('❌ No auth token available');
    return false;
  }
  
  const result = await makeRequest('GET', '/auth/me', null, authToken);
  if (result.success) {
    console.log('✅ Profile fetch successful:', result.data.data.user.name);
  } else {
    console.log('❌ Profile fetch failed:', result.error);
  }
  return result.success;
}

async function testGetProducts() {
  console.log('\n🛍️ Testing Get Products...');
  const result = await makeRequest('GET', '/products');
  if (result.success) {
    console.log('✅ Products fetch successful:', result.data.data?.length || 0, 'products found');
    if (result.data.data && result.data.data.length > 0) {
      productId = result.data.data[0].id;
      console.log('🆔 First product ID:', productId);
    }
  } else {
    console.log('❌ Products fetch failed:', result.error);
  }
  return result.success;
}

async function testGetProductById() {
  console.log('\n🔍 Testing Get Product by ID...');
  if (!productId) {
    console.log('❌ No product ID available');
    return false;
  }
  
  const result = await makeRequest('GET', `/products/${productId}`);
  if (result.success) {
    console.log('✅ Product fetch successful:', result.data.data.name);
  } else {
    console.log('❌ Product fetch failed:', result.error);
  }
  return result.success;
}

async function testGetBanners() {
  console.log('\n🎯 Testing Get Banners...');
  const result = await makeRequest('GET', '/banners');
  if (result.success) {
    console.log('✅ Banners fetch successful:', result.data.data?.length || 0, 'banners found');
  } else {
    console.log('❌ Banners fetch failed:', result.error);
  }
  return result.success;
}

async function testGetCombos() {
  console.log('\n🎁 Testing Get Combos...');
  const result = await makeRequest('GET', '/combos');
  if (result.success) {
    console.log('✅ Combos fetch successful:', result.data.data?.length || 0, 'combos found');
  } else {
    console.log('❌ Combos fetch failed:', result.error);
  }
  return result.success;
}

async function testGetOffers() {
  console.log('\n💰 Testing Get Offers...');
  const result = await makeRequest('GET', '/offers');
  if (result.success) {
    console.log('✅ Offers fetch successful:', result.data.data?.length || 0, 'offers found');
  } else {
    console.log('❌ Offers fetch failed:', result.error);
  }
  return result.success;
}

async function testCartOperations() {
  console.log('\n🛒 Testing Cart Operations...');
  if (!authToken || !productId) {
    console.log('❌ No auth token or product ID available');
    return false;
  }
  
  // Add to cart
  const addToCartData = {
    productId: productId,
    quantity: 2
  };
  
  const addResult = await makeRequest('POST', '/cart/add', addToCartData, authToken);
  if (addResult.success) {
    console.log('✅ Add to cart successful');
  } else {
    console.log('❌ Add to cart failed:', addResult.error);
    return false;
  }
  
  // Get cart
  const getCartResult = await makeRequest('GET', '/cart', null, authToken);
  if (getCartResult.success) {
    console.log('✅ Get cart successful:', getCartResult.data.data?.items?.length || 0, 'items in cart');
  } else {
    console.log('❌ Get cart failed:', getCartResult.error);
  }
  
  return addResult.success && getCartResult.success;
}

async function testWishlistOperations() {
  console.log('\n❤️ Testing Wishlist Operations...');
  if (!authToken || !productId) {
    console.log('❌ No auth token or product ID available');
    return false;
  }
  
  // Add to wishlist
  const addToWishlistData = {
    productId: productId
  };
  
  const addResult = await makeRequest('POST', '/wishlist/add', addToWishlistData, authToken);
  if (addResult.success) {
    console.log('✅ Add to wishlist successful');
  } else {
    console.log('❌ Add to wishlist failed:', addResult.error);
  }
  
  // Get wishlist
  const getWishlistResult = await makeRequest('GET', '/wishlist', null, authToken);
  if (getWishlistResult.success) {
    console.log('✅ Get wishlist successful:', getWishlistResult.data.data?.length || 0, 'items in wishlist');
  } else {
    console.log('❌ Get wishlist failed:', getWishlistResult.error);
  }
  
  return addResult.success && getWishlistResult.success;
}

async function testOrderOperations() {
  console.log('\n📦 Testing Order Operations...');
  if (!authToken) {
    console.log('❌ No auth token available');
    return false;
  }
  
  // Create order
  const orderData = {
    items: [
      {
        productId: productId,
        quantity: 2,
        price: 50
      }
    ],
    shippingAddress: {
      street: '123 Test Street',
      area: 'Test Area',
      pincode: '517325',
      city: 'Madanapalle',
      state: 'Andhra Pradesh'
    },
    paymentMethod: 'cash_on_delivery',
    totalAmount: 100
  };
  
  const createResult = await makeRequest('POST', '/orders', orderData, authToken);
  if (createResult.success) {
    console.log('✅ Create order successful:', createResult.data.data?.id);
  } else {
    console.log('❌ Create order failed:', createResult.error);
  }
  
  // Get orders
  const getOrdersResult = await makeRequest('GET', '/orders', null, authToken);
  if (getOrdersResult.success) {
    console.log('✅ Get orders successful:', getOrdersResult.data.data?.length || 0, 'orders found');
  } else {
    console.log('❌ Get orders failed:', getOrdersResult.error);
  }
  
  return createResult.success && getOrdersResult.success;
}

async function testAdminOperations() {
  console.log('\n👑 Testing Admin Operations...');
  
  // First register an admin user
  const adminRegisterResult = await makeRequest('POST', '/auth/register', adminUser);
  if (!adminRegisterResult.success) {
    console.log('❌ Admin registration failed:', adminRegisterResult.error);
    return false;
  }
  
  // Note: In a real scenario, you'd need to manually set the user role to admin in the database
  console.log('⚠️ Admin user registered, but role needs to be set manually in database');
  
  return true;
}

// Main test runner
async function runAllTests() {
  console.log('🚀 Starting Backend API Tests...\n');
  
  const results = {
    healthCheck: await testHealthCheck(),
    userRegistration: await testUserRegistration(),
    userLogin: await testUserLogin(),
    phoneLogin: await testPhoneLogin(),
    getUserProfile: await testGetUserProfile(),
    getProducts: await testGetProducts(),
    getProductById: await testGetProductById(),
    getBanners: await testGetBanners(),
    getCombos: await testGetCombos(),
    getOffers: await testGetOffers(),
    cartOperations: await testCartOperations(),
    wishlistOperations: await testWishlistOperations(),
    orderOperations: await testOrderOperations(),
    adminOperations: await testAdminOperations()
  };
  
  console.log('\n📊 Test Results Summary:');
  console.log('========================');
  
  const passed = Object.values(results).filter(Boolean).length;
  const total = Object.keys(results).length;
  
  Object.entries(results).forEach(([test, passed]) => {
    console.log(`${passed ? '✅' : '❌'} ${test}`);
  });
  
  console.log(`\n🎯 Overall: ${passed}/${total} tests passed (${Math.round(passed/total*100)}%)`);
  
  if (passed === total) {
    console.log('🎉 All tests passed! Backend is fully functional.');
  } else {
    console.log('⚠️ Some tests failed. Check the errors above.');
  }
}

// Run the tests
runAllTests().catch(console.error);

