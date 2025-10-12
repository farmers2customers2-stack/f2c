#!/usr/bin/env node

/**
 * FreshMart Database Migration Script
 * Migrates data from SQLite to PostgreSQL (Supabase)
 * Run this script ONCE when setting up production database
 */

const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

// SQLite connection (development database)
const sqliteDb = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../data/freshmart_dev.db'),
  logging: false
});

// PostgreSQL connection (production database)
const pgDb = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: console.log,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  }
});

async function migrateDatabase() {
  console.log('🚀 Starting FreshMart Database Migration');
  console.log('=====================================');

  try {
    // Step 1: Test connections
    console.log('\n🔍 Testing database connections...');
    await Promise.all([
      sqliteDb.authenticate(),
      pgDb.authenticate()
    ]);
    console.log('✅ Both databases connected successfully');

    // Step 2: Enable UUID extensions
    console.log('\n📦 Enabling UUID extensions...');
    await pgDb.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');
    await pgDb.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto";');
    console.log('✅ UUID extensions enabled');

    // Step 3: Sync models to create tables
    console.log('\n🏗️  Creating database tables...');

    // Import models
    const { User, Product, Banner, Order, Cart, Wishlist, FAQ } = require('../models');

    // Sync all models
    await pgDb.sync({ force: true });
    console.log('✅ All tables created successfully');

    // Step 4: Migrate data
    console.log('\n📊 Migrating data from SQLite to PostgreSQL...');

    // Migrate Users
    console.log('👥 Migrating users...');
    const users = await sqliteDb.query('SELECT * FROM Users', { type: Sequelize.QueryTypes.SELECT });
    for (const user of users) {
      try {
        // Remove SQLite-specific fields and add PostgreSQL defaults
        const { id, createdAt, updatedAt, ...userData } = user;
        await User.create({
          id: user.id,
          ...userData,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        });
        console.log(`   ✅ Migrated user: ${user.name} (${user.email})`);
      } catch (error) {
        console.log(`   ❌ Failed to migrate user ${user.email}: ${error.message}`);
      }
    }

    // Migrate Products
    console.log('📦 Migrating products...');
    const products = await sqliteDb.query('SELECT * FROM Products', { type: Sequelize.QueryTypes.SELECT });
    for (const product of products) {
      try {
        const { id, createdAt, updatedAt, ...productData } = product;
        await Product.create({
          id: product.id,
          ...productData,
          createdAt: product.createdAt,
          updatedAt: product.updatedAt
        });
        console.log(`   ✅ Migrated product: ${product.name}`);
      } catch (error) {
        console.log(`   ❌ Failed to migrate product ${product.name}: ${error.message}`);
      }
    }

    // Migrate Banners
    console.log('🎨 Migrating banners...');
    const banners = await sqliteDb.query('SELECT * FROM Banners', { type: Sequelize.QueryTypes.SELECT });
    for (const banner of banners) {
      try {
        const { id, createdAt, updatedAt, ...bannerData } = banner;
        await Banner.create({
          id: product.id,
          ...bannerData,
          createdAt: banner.createdAt,
          updatedAt: banner.updatedAt
        });
        console.log(`   ✅ Migrated banner: ${banner.title}`);
      } catch (error) {
        console.log(`   ❌ Failed to migrate banner ${banner.title}: ${error.message}`);
      }
    }

    // Migrate FAQs
    console.log('❓ Migrating FAQs...');
    const faqs = await sqliteDb.query('SELECT * FROM FAQs', { type: Sequelize.QueryTypes.SELECT });
    for (const faq of faqs) {
      try {
        const { id, createdAt, updatedAt, ...faqData } = faq;
        await FAQ.create({
          id: faq.id,
          ...faqData,
          createdAt: faq.createdAt,
          updatedAt: faq.updatedAt
        });
        console.log(`   ✅ Migrated FAQ: ${faq.question.substring(0, 50)}...`);
      } catch (error) {
        console.log(`   ❌ Failed to migrate FAQ: ${error.message}`);
      }
    }

    // Step 5: Verify migration
    console.log('\n🔍 Verifying migration...');

    const [pgUsers] = await pgDb.query('SELECT COUNT(*) as count FROM "Users"');
    const [pgProducts] = await pgDb.query('SELECT COUNT(*) as count FROM "Products"');
    const [pgBanners] = await pgDb.query('SELECT COUNT(*) as count FROM "Banners"');
    const [pgFaqs] = await pgDb.query('SELECT COUNT(*) as count FROM "FAQs"');

    console.log(`📊 Migration Summary:`);
    console.log(`   👥 Users: ${pgUsers[0].count} migrated`);
    console.log(`   📦 Products: ${pgProducts[0].count} migrated`);
    console.log(`   🎨 Banners: ${pgBanners[0].count} migrated`);
    console.log(`   ❓ FAQs: ${pgFaqs[0].count} migrated`);

    // Step 6: Close connections
    await sqliteDb.close();
    await pgDb.close();

    console.log('\n🎉 Migration completed successfully!');
    console.log('✅ Your production database is ready for deployment');

  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    console.error('Error details:', error.message);

    // Close connections on error
    try {
      await sqliteDb.close();
      await pgDb.close();
    } catch (closeError) {
      console.error('Error closing connections:', closeError.message);
    }

    process.exit(1);
  }
}

// Environment check
if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL environment variable is required');
  console.error('Please set your Supabase connection string in .env file');
  process.exit(1);
}

// Run migration
migrateDatabase();
