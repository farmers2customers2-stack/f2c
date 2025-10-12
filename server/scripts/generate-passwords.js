// Generate correct password hashes
const bcrypt = require('bcryptjs');

async function generatePasswords() {
  console.log('🔐 Generating password hashes...\n');
  
  const passwords = [
    { name: 'mahesh123', plain: 'mahesh123' },
    { name: 'mohana123', plain: 'mohana123' },
    { name: 'test123', plain: 'test123' }
  ];
  
  for (const pwd of passwords) {
    const hash = await bcrypt.hash(pwd.plain, 10);
    console.log(`${pwd.name}: '${hash}',`);
  }
}

generatePasswords();
