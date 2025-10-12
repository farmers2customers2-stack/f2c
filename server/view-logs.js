const fs = require('fs');
const path = require('path');

// Path to the log file
const logPath = path.join(__dirname, 'logs', 'app.log');

// Function to read and display the last N lines of a file
function tailFile(filePath, numLines = 20) {
  try {
    if (!fs.existsSync(filePath)) {
      console.log(`Log file not found at: ${filePath}`);
      return;
    }

    const stats = fs.statSync(filePath);
    if (stats.size === 0) {
      console.log('Log file is empty');
      return;
    }

    const fileContent = fs.readFileSync(filePath, 'utf8');
    const lines = fileContent.split('\n').filter(line => line.trim() !== '');
    const lastLines = lines.slice(-numLines).join('\n');
    
    console.log(`=== Last ${Math.min(numLines, lines.length)} lines of ${filePath} ===`);
    console.log(lastLines);
    console.log('='.repeat(60));
  } catch (error) {
    console.error('Error reading log file:', error);
  }
}

// Check if logs directory exists
const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) {
  console.log('Logs directory does not exist. No logs to display.');
} else {
  tailFile(logPath);
}
