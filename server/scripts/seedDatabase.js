require('dotenv').config();
const { sequelize } = require('../config/database');
const { User, Product } = require('../models');
const { users, products } = require('../data/seedData');

const seedDatabase = async () => {
  try {
    // Connect to PostgreSQL
    await sequelize.authenticate();
    console.log('Connected to PostgreSQL');

    // Sync database (create tables)
    await sequelize.sync({ force: true });
    console.log('Database synchronized');

    // Seed users
    console.log('Seeding users...');
    const createdUsers = await User.bulkCreate(users, { 
      individualHooks: true // This ensures password hashing hooks run
    });
    console.log(`${createdUsers.length} users created`);

    // Seed products
    console.log('Seeding products...');
    const createdProducts = await Product.bulkCreate(products);
    console.log(`${createdProducts.length} products created`);

    console.log('Database seeded successfully!');
    console.log('\n=== Demo Accounts ===');
    console.log('Customer Account:');
    console.log('Email: demo@customer.com');
    console.log('Password: password123');
    console.log('\nAdmin Account:');
    console.log('Email: admin@freshmart.com');
    console.log('Password: admin123');
    console.log('\nDelivery Account:');
    console.log('Email: delivery@freshmart.com');
    console.log('Password: delivery123');
    console.log('====================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seeding function
seedDatabase();
