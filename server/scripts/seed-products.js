// Script to seed products with filter options
const { Product } = require('../models');

async function seedProducts() {
  try {
    console.log('🌱 Seeding products with filter options...\n');

    const sampleProducts = [
      {
        name: 'Organic Fresh Tomatoes',
        description: 'Premium organic tomatoes grown without pesticides',
        category: 'vegetables',
        subcategory: 'tomatoes',
        price: 45.00,
        unit: 'kg',
        images: [{ url: '/uploads/products/tomatoes.jpg', alt: 'Fresh Tomatoes' }],
        ratings: { average: 4.5, count: 120 },
        stock: { quantity: 50, threshold: 10 },
        farm: { name: 'Green Valley Farm', organic: true },
        isActive: true,
        isFeatured: true,
        bestSeller: true,
        seasonal: false,
        freshness: { expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Seasonal Mangoes',
        description: 'Sweet and juicy seasonal mangoes, perfect for summer',
        category: 'fruits',
        subcategory: 'mangoes',
        price: 120.00,
        unit: 'kg',
        images: [{ url: '/uploads/products/mangoes.jpg', alt: 'Fresh Mangoes' }],
        ratings: { average: 4.8, count: 85 },
        stock: { quantity: 30, threshold: 5 },
        farm: { name: 'Sunshine Orchards', organic: false },
        isActive: true,
        isFeatured: false,
        bestSeller: false,
        seasonal: true,
        freshness: { expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) },
        discount: { percentage: 10, validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) }
      },
      {
        name: 'Organic Spinach',
        description: 'Fresh organic spinach leaves, rich in iron and vitamins',
        category: 'vegetables',
        subcategory: 'leafy-greens',
        price: 35.00,
        unit: 'bundle',
        images: [{ url: '/uploads/products/spinach.jpg', alt: 'Fresh Spinach' }],
        ratings: { average: 4.3, count: 95 },
        stock: { quantity: 40, threshold: 8 },
        farm: { name: 'Organic Fields', organic: true },
        isActive: true,
        isFeatured: false,
        bestSeller: true,
        seasonal: false,
        freshness: { expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) },
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Fresh Milk',
        description: 'Pure and fresh dairy milk from local farms',
        category: 'dairy',
        subcategory: 'milk',
        price: 55.00,
        unit: 'liter',
        images: [{ url: '/uploads/products/milk.jpg', alt: 'Fresh Milk' }],
        ratings: { average: 4.6, count: 200 },
        stock: { quantity: 25, threshold: 5 },
        farm: { name: 'Happy Cow Dairy', organic: false },
        isActive: true,
        isFeatured: true,
        bestSeller: true,
        seasonal: false,
        freshness: { expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) },
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Seasonal Strawberries',
        description: 'Sweet and juicy strawberries, perfect for the season',
        category: 'fruits',
        subcategory: 'berries',
        price: 180.00,
        unit: 'kg',
        images: [{ url: '/uploads/products/strawberries.jpg', alt: 'Fresh Strawberries' }],
        ratings: { average: 4.7, count: 65 },
        stock: { quantity: 15, threshold: 3 },
        farm: { name: 'Berry Hills Farm', organic: true },
        isActive: true,
        isFeatured: false,
        bestSeller: false,
        seasonal: true,
        freshness: { expiryDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000) },
        discount: { percentage: 15, validUntil: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000) }
      },
      {
        name: 'Organic Carrots',
        description: 'Crunchy organic carrots, perfect for salads and cooking',
        category: 'vegetables',
        subcategory: 'root-vegetables',
        price: 40.00,
        unit: 'kg',
        images: [{ url: '/uploads/products/carrots.jpg', alt: 'Fresh Carrots' }],
        ratings: { average: 4.4, count: 110 },
        stock: { quantity: 60, threshold: 12 },
        farm: { name: 'Earth Organic', organic: true },
        isActive: true,
        isFeatured: false,
        bestSeller: true,
        seasonal: false,
        freshness: { expiryDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) },
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Fresh Mint',
        description: 'Aromatic fresh mint leaves for cooking and beverages',
        category: 'herbs',
        subcategory: 'mint',
        price: 25.00,
        unit: 'bundle',
        images: [{ url: '/uploads/products/mint.jpg', alt: 'Fresh Mint' }],
        ratings: { average: 4.2, count: 45 },
        stock: { quantity: 35, threshold: 7 },
        farm: { name: 'Herb Garden', organic: false },
        isActive: true,
        isFeatured: false,
        bestSeller: false,
        seasonal: false,
        freshness: { expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) },
        discount: { percentage: 0, validUntil: null }
      },
      {
        name: 'Organic Bananas',
        description: 'Sweet organic bananas, rich in potassium',
        category: 'fruits',
        subcategory: 'bananas',
        price: 65.00,
        unit: 'dozen',
        images: [{ url: '/uploads/products/bananas.jpg', alt: 'Fresh Bananas' }],
        ratings: { average: 4.5, count: 150 },
        stock: { quantity: 80, threshold: 15 },
        farm: { name: 'Tropical Organic', organic: true },
        isActive: true,
        isFeatured: true,
        bestSeller: true,
        seasonal: false,
        freshness: { expiryDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000) },
        discount: { percentage: 5, validUntil: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000) }
      }
    ];

    let createdCount = 0;
    let updatedCount = 0;

    for (const productData of sampleProducts) {
      try {
        const [product, created] = await Product.findOrCreate({
          where: { name: productData.name },
          defaults: productData
        });

        if (created) {
          console.log(`✅ Created product: ${productData.name}`);
          createdCount++;
        } else {
          // Update existing product with new fields
          await product.update({
            bestSeller: productData.bestSeller,
            seasonal: productData.seasonal,
            farm: productData.farm
          });
          console.log(`🔄 Updated product: ${productData.name}`);
          updatedCount++;
        }
      } catch (productError) {
        console.error(`❌ Error processing ${productData.name}:`, productError.message);
      }
    }

    console.log('\n📊 Summary:');
    console.log(`   • New products created: ${createdCount}`);
    console.log(`   • Existing products updated: ${updatedCount}`);
    console.log(`   • Total products processed: ${sampleProducts.length}`);

    console.log('\n🎉 Product seeding completed successfully!');
    console.log('\n🏷️ Filter Options Available:');
    console.log('   • Organic: Products from organic farms');
    console.log('   • Seasonal: Currently in-season products');
    console.log('   • Best Sellers: Most popular products');

  } catch (error) {
    console.error('❌ Product seeding failed:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

// Run the seeding
seedProducts()
  .then(() => {
    console.log('\n✨ Product seeding script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script execution failed:', error);
    process.exit(1);
  });
