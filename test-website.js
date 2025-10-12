#!/usr/bin/env node

/**
 * FreshMart Website Testing Script
 * Comprehensive testing for deployment readiness
 */

const axios = require('axios');
const { sequelize } = require('../server/config/database');

const BASE_URL = 'http://localhost:5000/api';
const FRONTEND_URL = 'http://localhost:3000';

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bright: '\x1b[1m'
};

class WebsiteTester {
  constructor() {
    this.results = {
      passed: 0,
      failed: 0,
      warnings: 0
    };
  }

  log(message, type = 'info') {
    const color = {
      success: colors.green,
      error: colors.red,
      warning: colors.yellow,
      info: colors.blue
    }[type] || colors.reset;

    console.log(`${color}${message}${colors.reset}`);
  }

  async testDatabase() {
    this.log('\n🗄️  DATABASE CONNECTIVITY TEST', 'info');
    this.log('=====================================', 'info');

    try {
      await sequelize.authenticate();
      this.log('✅ Database connection: SUCCESS', 'success');

      // Check tables
      const [tables] = await sequelize.query('SELECT name FROM sqlite_master WHERE type="table"');
      this.log(`📋 Tables found: ${tables.map(t => t.name).join(', ')}`, 'success');

      // Check data counts
      const [products] = await sequelize.query('SELECT COUNT(*) as count FROM Products');
      const [users] = await sequelize.query('SELECT COUNT(*) as count FROM Users');

      this.log(`📦 Products: ${products[0].count}`, 'success');
      this.log(`👥 Users: ${users[0].count}`, 'success');

      if (products[0].count > 0 && users[0].count > 0) {
        this.log('✅ Database has sufficient test data', 'success');
        this.results.passed++;
      } else {
        this.log('⚠️  Database may need more test data', 'warning');
        this.results.warnings++;
      }

    } catch (error) {
      this.log(`❌ Database connection: FAILED - ${error.message}`, 'error');
      this.results.failed++;
      return false;
    }

    return true;
  }

  async testBackendAPI() {
    this.log('\n🔧 BACKEND API TEST', 'info');
    this.log('===================', 'info');

    const endpoints = [
      { name: 'Health Check', url: '/health', method: 'GET' },
      { name: 'Products List', url: '/products?limit=3', method: 'GET' },
      { name: 'Featured Products', url: '/products/featured', method: 'GET' },
      { name: 'Product Categories', url: '/products/categories', method: 'GET' },
      { name: 'Banners', url: '/banners', method: 'GET' },
      { name: 'Active Banners', url: '/banners/active', method: 'GET' },
      { name: 'Combos', url: '/combos', method: 'GET' },
      { name: 'Offers', url: '/offers', method: 'GET' },
    ];

    for (const endpoint of endpoints) {
      try {
        const response = await axios({
          method: endpoint.method,
          url: BASE_URL + endpoint.url,
          timeout: 5000
        });

        this.log(`✅ ${endpoint.name}: ${response.status}`, 'success');

        if (response.data?.data) {
          const dataInfo = this.getDataInfo(response.data.data);
          this.log(`   📊 ${dataInfo}`, 'success');
        }

        this.results.passed++;
      } catch (error) {
        this.log(`❌ ${endpoint.name}: FAILED`, 'error');
        this.log(`   💡 ${error.message}`, 'error');
        this.results.failed++;
      }
    }
  }

  getDataInfo(data) {
    if (Array.isArray(data)) {
      return `Array with ${data.length} items`;
    } else if (typeof data === 'object' && data !== null) {
      const keys = Object.keys(data);
      return `Object with keys: ${keys.join(', ')}`;
    }
    return `Data: ${data}`;
  }

  async testFrontendPages() {
    this.log('\n🌐 FRONTEND PAGES TEST', 'info');
    this.log('======================', 'info');

    const pages = [
      { name: 'Home Page', url: '/' },
      { name: 'Products Page', url: '/products' },
      { name: 'Cart Page', url: '/cart' },
      { name: 'Wishlist Page', url: '/wishlist' },
      { name: 'Orders Page', url: '/orders' },
      { name: 'Profile Page', url: '/profile' },
      { name: 'Login Page', url: '/login' },
      { name: 'Register Page', url: '/register' },
    ];

    for (const page of pages) {
      try {
        await axios.get(FRONTEND_URL + page.url, {
          timeout: 3000,
          maxRedirects: 0,
          validateStatus: (status) => status < 500
        });
        this.log(`✅ ${page.name}: ACCESSIBLE`, 'success');
        this.results.passed++;
      } catch (error) {
        this.log(`❌ ${page.name}: NOT ACCESSIBLE`, 'error');
        this.log(`   💡 ${error.message}`, 'error');
        this.results.failed++;
      }
    }
  }

  async testAuthentication() {
    this.log('\n🔐 AUTHENTICATION TEST', 'info');
    this.log('======================', 'info');

    const testUsers = [
      { email: 'customer@demo.com', password: 'Customer@123', expectedRole: 'customer' },
      { email: 'admin@freshmart.com', password: 'Admin@123', expectedRole: 'admin' }
    ];

    for (const user of testUsers) {
      try {
        const response = await axios.post(BASE_URL + '/auth/login', {
          email: user.email,
          password: user.password
        });

        if (response.data?.success) {
          this.log(`✅ Login ${user.email}: SUCCESS`, 'success');
          this.log(`   👤 Role: ${response.data.data?.user?.role}`, 'success');
          this.results.passed++;
        } else {
          this.log(`❌ Login ${user.email}: FAILED`, 'error');
          this.results.failed++;
        }
      } catch (error) {
        this.log(`❌ Login ${user.email}: ERROR - ${error.message}`, 'error');
        this.results.failed++;
      }
    }
  }

  async testEcommerceFlows() {
    this.log('\n🛒 E-COMMERCE FLOWS TEST', 'info');
    this.log('========================', 'info');

    try {
      // Get products for cart testing
      const productsResponse = await axios.get(BASE_URL + '/products?limit=2');
      const products = productsResponse.data?.data?.products || [];

      if (products.length >= 2) {
        // Test adding to cart
        const cartResponse = await axios.post(BASE_URL + '/cart/add', {
          productId: products[0]._id || products[0].id,
          quantity: 2
        });

        if (cartResponse.data?.success) {
          this.log('✅ Add to Cart: SUCCESS', 'success');
          this.results.passed++;
        } else {
          this.log('❌ Add to Cart: FAILED', 'error');
          this.results.failed++;
        }

        // Test cart retrieval
        const getCartResponse = await axios.get(BASE_URL + '/cart');
        if (getCartResponse.data?.success) {
          this.log('✅ Get Cart: SUCCESS', 'success');
          this.results.passed++;
        } else {
          this.log('❌ Get Cart: FAILED', 'error');
          this.results.failed++;
        }

      } else {
        this.log('⚠️  Not enough products for cart testing', 'warning');
        this.results.warnings++;
      }

    } catch (error) {
      this.log(`❌ E-commerce flows test: ERROR - ${error.message}`, 'error');
      this.results.failed++;
    }
  }

  async testErrorHandling() {
    this.log('\n🚨 ERROR HANDLING TEST', 'info');
    this.log('======================', 'info');

    // Test 404 route
    try {
      await axios.get(BASE_URL + '/nonexistent-route', { timeout: 3000 });
      this.log('❌ 404 handling: Should have returned 404', 'error');
      this.results.failed++;
    } catch (error) {
      if (error.response?.status === 404) {
        this.log('✅ 404 handling: Correctly returns 404', 'success');
        this.results.passed++;
      } else {
        this.log(`❌ 404 handling: Unexpected error - ${error.message}`, 'error');
        this.results.failed++;
      }
    }

    // Test invalid login
    try {
      await axios.post(BASE_URL + '/auth/login', {
        email: 'invalid@test.com',
        password: 'wrongpassword'
      });

      this.log('❌ Invalid login: Should have failed', 'error');
      this.results.failed++;
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 400) {
        this.log('✅ Invalid login: Correctly rejected', 'success');
        this.results.passed++;
      } else {
        this.log(`❌ Invalid login: Unexpected response - ${error.message}`, 'error');
        this.results.failed++;
      }
    }
  }

  async runAllTests() {
    this.log('🚀 FRESHMART WEBSITE COMPREHENSIVE TEST SUITE', 'info');
    this.log('=============================================', 'info');
    this.log(`Started at: ${new Date().toISOString()}`, 'info');

    try {
      // Core functionality tests
      await this.testDatabase();
      await this.testBackendAPI();

      // Frontend tests
      await this.testFrontendPages();

      // Feature tests
      await this.testAuthentication();
      await this.testEcommerceFlows();
      await this.testErrorHandling();

      // Summary
      this.log('\n📊 TEST RESULTS SUMMARY', 'info');
      this.log('======================', 'info');
      this.log(`✅ Passed: ${this.results.passed}`, 'success');
      this.log(`❌ Failed: ${this.results.failed}`, 'error');
      this.log(`⚠️  Warnings: ${this.results.warnings}`, 'warning');

      const totalTests = this.results.passed + this.results.failed;
      const successRate = ((this.results.passed / totalTests) * 100).toFixed(1);

      this.log(`📈 Success Rate: ${successRate}%`, 'info');

      if (this.results.failed === 0) {
        this.log('🎉 ALL TESTS PASSED! Website is ready for deployment.', 'success');
        return true;
      } else {
        this.log('⚠️  SOME TESTS FAILED! Please fix issues before deployment.', 'warning');
        return false;
      }

    } catch (error) {
      this.log(`💥 Test suite crashed: ${error.message}`, 'error');
      return false;
    }
  }
}

// Run tests if called directly
if (require.main === module) {
  const tester = new WebsiteTester();
  tester.runAllTests().then(success => {
    process.exit(success ? 0 : 1);
  });
}

module.exports = WebsiteTester;
