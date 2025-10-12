// Script to create admin users for FreshMart application
const { User } = require('./models');
const bcrypt = require('bcryptjs');

async function setupAdmins() {
  try {
    console.log('🔧 Setting up admin users for FreshMart...\n');

    const adminUsers = [
      {
        name: 'Mahesh Admin',
        email: 'mahesh@gmail.com',
        password: 'mahesh123',
        phone: '9876543201',
        address: {
          street: '123 Admin Street',
          area: 'Admin Area',
          city: 'Madanapalle',
          state: 'Andhra Pradesh',
          pincode: '517325'
        },
        role: /** @type {'admin'} */ ('admin'),
        isVerified: true
      },
      {
        name: 'Mohana Admin',
        email: 'mohana@gmail.com',
        password: 'mohana123',
        phone: '9876543202',
        address: {
          street: '124 Admin Street',
          area: 'Admin Area',
          city: 'Madanapalle',
          state: 'Andhra Pradesh',
          pincode: '517325'
        },
        role: /** @type {'admin'} */ ('admin'),
        isVerified: true
      },
      {
        name: 'Prakash Admin',
        email: 'prakash@gmail.com',
        password: 'prakash123',
        phone: '9876543203',
        address: {
          street: '125 Admin Street',
          area: 'Admin Area',
          city: 'Madanapalle',
          state: 'Andhra Pradesh',
          pincode: '517325'
        },
        role: /** @type {'admin'} */ ('admin'),
        isVerified: true
      },
      {
        name: 'Manasa Admin',
        email: 'manasa@gmail.com',
        password: 'manasa123',
        phone: '9876543204',
        address: {
          street: '126 Admin Street',
          area: 'Admin Area',
          city: 'Madanapalle',
          state: 'Andhra Pradesh',
          pincode: '517325'
        },
        role: /** @type {'admin'} */ ('admin'),
        isVerified: true
      },
      {
        name: 'Purush Admin',
        email: 'purush@gmail.com',
        password: 'purush123',
        phone: '9876543205',
        address: {
          street: '127 Admin Street',
          area: 'Admin Area',
          city: 'Madanapalle',
          state: 'Andhra Pradesh',
          pincode: '517325'
        },
        role: /** @type {'admin'} */ ('admin'),
        isVerified: true
      },
      {
        name: 'Nithish Admin',
        email: 'nithish@gmail.com',
        password: 'nithish123',
        phone: '9876543206',
        address: {
          street: '128 Admin Street',
          area: 'Admin Area',
          city: 'Madanapalle',
          state: 'Andhra Pradesh',
          pincode: '517325'
        },
        role: /** @type {'admin'} */ ('admin'),
        isVerified: true
      }
    ];

    let createdCount = 0;
    let updatedCount = 0;

    for (const adminData of adminUsers) {
      try {
        // Check if user already exists
        const existingUser = await User.findOne({ where: { email: adminData.email } });
        
        if (existingUser) {
          // Update existing user to admin role
          await existingUser.update({
            role: /** @type {'admin'} */ ('admin'),
            isVerified: true,
            name: adminData.name
          });
          console.log(`✅ Updated existing user to admin: ${adminData.email}`);
          updatedCount++;
        } else {
          // Create new admin user
          const [user, created] = await User.findOrCreate({
            where: { email: adminData.email },
            defaults: adminData
          });
          
          if (created) {
            console.log(`🆕 Created new admin user: ${adminData.email}`);
            createdCount++;
          } else {
            console.log(`ℹ️  Admin user already exists: ${adminData.email}`);
          }
        }
      } catch (userError) {
        console.error(`❌ Error processing ${adminData.email}:`, userError.message);
      }
    }

    console.log('\n📊 Summary:');
    console.log(`   • New admin users created: ${createdCount}`);
    console.log(`   • Existing users updated to admin: ${updatedCount}`);
    console.log(`   • Total admin users processed: ${adminUsers.length}`);

    console.log('\n🎉 Admin setup completed successfully!');
    console.log('\n📋 Admin Login Credentials:');
    adminUsers.forEach(admin => {
      console.log(`   • ${admin.email} / ${admin.password}`);
    });

  } catch (error) {
    console.error('❌ Admin setup failed:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

// Run the setup
setupAdmins()
  .then(() => {
    console.log('\n✨ Admin setup script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script execution failed:', error);
    process.exit(1);
  });
