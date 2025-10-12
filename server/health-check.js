// Simple health check for the server
const http = require('http');

function checkHealth() {
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/health',
    method: 'GET',
    timeout: 5000
  };

  const req = http.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
      try {
        const response = JSON.parse(data);
        console.log('✅ Server is healthy:', response.message);
      } catch (err) {
        console.log('⚠️  Server responded but with invalid JSON');
      }
    });
  });

  req.on('error', (err) => {
    console.log('❌ Server health check failed:', err.message);
  });

  req.on('timeout', () => {
    console.log('⏰ Server health check timed out');
    req.destroy();
  });

  req.end();
}

checkHealth();
