// Script to seed sample offers
const { Offer, Product } = require('../models');

async function seedOffers() {
  try {
    console.log('🎁 Seeding sample offers...\n');

    // Get some products to use as free items
    const products = await Product.findAll({
      where: { isActive: true },
      attributes: ['id', 'name', 'price', 'unit'],
      limit: 10
    });

    if (products.length < 3) {
      console.log('❌ Not enough products found. Please seed products first.');
      return;
    }

    const productsData = products.map(p => p.get({ plain: true }));
    
    // Create sample offers with the format requested
    const sampleOffers = [
      {
        title: 'Get Fresh Bananas absolutely FREE when you shop for ₹1,000 or more!',
        description: 'Shop for ₹1,000 and get Fresh Bananas (1 dozen) for FREE! Perfect for your daily nutrition needs. Valid on all products across our store.',
        minimumPurchase: 1000.00,
        freeItemId: productsData.find(p => p.name.toLowerCase().includes('banana'))?.id || productsData[0].id,
        freeItemName: productsData.find(p => p.name.toLowerCase().includes('banana'))?.name || productsData[0].name,
        freeItemQuantity: 1,
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        isActive: true,
        image: '/uploads/offers/banana-offer.jpg'
      },
      {
        title: 'Get Organic Tomatoes absolutely FREE when you shop for ₹750 or more!',
        description: 'Shop for ₹750 and get Organic Tomatoes (0.5kg) for FREE! Fresh from local farms, perfect for your cooking needs.',
        minimumPurchase: 750.00,
        freeItemId: productsData.find(p => p.name.toLowerCase().includes('tomato'))?.id || productsData[1].id,
        freeItemName: productsData.find(p => p.name.toLowerCase().includes('tomato'))?.name || productsData[1].name,
        freeItemQuantity: 1,
        startDate: new Date(),
        endDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000), // 25 days from now
        isActive: true,
        image: '/uploads/offers/tomato-offer.jpg'
      },
      {
        title: 'Get Fresh Milk absolutely FREE when you shop for ₹500 or more!',
        description: 'Shop for ₹500 and get Fresh Milk (1 liter) for FREE! Pure and nutritious milk from local dairy farms.',
        minimumPurchase: 500.00,
        freeItemId: productsData.find(p => p.name.toLowerCase().includes('milk'))?.id || productsData[2].id,
        freeItemName: productsData.find(p => p.name.toLowerCase().includes('milk'))?.name || productsData[2].name,
        freeItemQuantity: 1,
        startDate: new Date(),
        endDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // 20 days from now
        isActive: true,
        image: '/uploads/offers/milk-offer.jpg'
      },
      {
        title: 'Get Organic Spinach absolutely FREE when you shop for ₹600 or more!',
        description: 'Shop for ₹600 and get Organic Spinach (2 bundles) for FREE! Rich in iron and vitamins, perfect for healthy meals.',
        minimumPurchase: 600.00,
        freeItemId: productsData.find(p => p.name.toLowerCase().includes('spinach'))?.id || productsData[3].id,
        freeItemName: productsData.find(p => p.name.toLowerCase().includes('spinach'))?.name || productsData[3].name,
        freeItemQuantity: 2,
        startDate: new Date(),
        endDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000), // 35 days from now
        isActive: true,
        image: '/uploads/offers/spinach-offer.jpg'
      },
      {
        title: 'Get Fresh Carrots absolutely FREE when you shop for ₹800 or more!',
        description: 'Shop for ₹800 and get Fresh Carrots (0.5kg) for FREE! Crunchy and sweet carrots, perfect for salads and cooking.',
        minimumPurchase: 800.00,
        freeItemId: productsData.find(p => p.name.toLowerCase().includes('carrot'))?.id || productsData[4].id,
        freeItemName: productsData.find(p => p.name.toLowerCase().includes('carrot'))?.name || productsData[4].name,
        freeItemQuantity: 1,
        startDate: new Date(),
        endDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000), // 28 days from now
        isActive: true,
        image: '/uploads/offers/carrot-offer.jpg'
      }
    ];

    let createdCount = 0;
    let skippedCount = 0;

    for (const offerData of sampleOffers) {
      try {
        const [offer, created] = await Offer.findOrCreate({
          where: { 
            title: offerData.title,
            minimumPurchase: offerData.minimumPurchase 
          },
          defaults: offerData
        });

        if (created) {
          console.log(`✅ Created offer: ${offerData.title.substring(0, 50)}...`);
          console.log(`   • Minimum Purchase: ₹${offerData.minimumPurchase}`);
          console.log(`   • Free Item: ${offerData.freeItemName} (${offerData.freeItemQuantity})`);
          console.log(`   • Valid until: ${offerData.endDate.toLocaleDateString()}`);
          createdCount++;
        } else {
          console.log(`🔄 Offer already exists: ${offerData.title.substring(0, 50)}...`);
          skippedCount++;
        }
      } catch (offerError) {
        console.error(`❌ Error creating offer "${offerData.title.substring(0, 30)}...":`, offerError.message);
        skippedCount++;
      }
    }

    console.log('\n📊 Summary:');
    console.log(`   • New offers created: ${createdCount}`);
    console.log(`   • Offers skipped: ${skippedCount}`);
    console.log(`   • Total offers processed: ${sampleOffers.length}`);

    console.log('\n🎉 Offers seeding completed successfully!');
    console.log('\n🎁 Sample Offer Features:');
    console.log('   • "Get [Item] absolutely FREE when you shop for ₹X or more!" format');
    console.log('   • Different minimum purchase amounts (₹500 - ₹1000)');
    console.log('   • Various free items with different quantities');
    console.log('   • Admin can modify these offers through the admin panel');
    console.log('   • All offers are currently active and valid for 20-35 days');

  } catch (error) {
    console.error('❌ Offers seeding failed:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

// Run the seeding
seedOffers()
  .then(() => {
    console.log('\n✨ Offers seeding script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script execution failed:', error);
    process.exit(1);
  });
