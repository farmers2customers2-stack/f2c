const { spawn } = require('child_process');
const path = require('path');

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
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

function logHeader(message) {
  log(`\n${message}`, colors.cyan);
}

function runTest(testName, testFile) {
  return new Promise((resolve, reject) => {
    logInfo(`Running ${testName}...`);
    
    const child = spawn('node', [testFile], {
      stdio: 'inherit',
      cwd: __dirname
    });

    child.on('close', (code) => {
      if (code === 0) {
        logSuccess(`${testName} completed successfully`);
        resolve();
      } else {
        logError(`${testName} failed with exit code ${code}`);
        reject(new Error(`${testName} failed`));
      }
    });

    child.on('error', (error) => {
      logError(`Failed to start ${testName}: ${error.message}`);
      reject(error);
    });
  });
}

async function runAllTests() {
  logHeader('🚀 Starting Comprehensive API Test Suite');
  log('This will run all test suites in sequence...\n', colors.magenta);

  const tests = [
    { name: 'Health Check', file: 'test-endpoints.js' },
    { name: 'Authentication Tests', file: 'test-auth.js' },
    { name: 'Product Tests', file: 'test-products.js' },
    { name: 'Admin Tests', file: 'test-admin.js' }
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      await runTest(test.name, test.file);
      passed++;
    } catch (error) {
      failed++;
      logWarning(`${test.name} failed, continuing with next test...`);
    }
    
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  logHeader('📊 Test Results Summary');
  logSuccess(`Passed: ${passed}`);
  if (failed > 0) {
    logError(`Failed: ${failed}`);
  }
  
  const total = passed + failed;
  const successRate = ((passed / total) * 100).toFixed(1);
  
  log(`\nOverall Success Rate: ${successRate}%`, successRate >= 75 ? colors.green : colors.yellow);
  
  if (failed === 0) {
    log('\n🎉 All tests passed! Your API is working correctly.', colors.green);
  } else {
    log('\n⚠️  Some tests failed. Check the output above for details.', colors.yellow);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logError(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
});

// Run all tests
runAllTests().catch(error => {
  logError(`Test runner failed: ${error.message}`);
  process.exit(1);
});
