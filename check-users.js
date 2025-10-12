const { User } = require('./models');

async function checkUsers() {
  try {
    const users = await User.findAll({ 
      attributes: ['id', 'name', 'email', 'phone', 'role'] 
    });
    
    console.log('Existing users:');
    users.forEach(u => {
      console.log(`- ${u.name} (${u.email}) - ${u.role}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkUsers();

