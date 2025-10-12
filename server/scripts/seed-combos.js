// Script to seed sample combo offers
const { Combo, Product } = require('../models');

async function seedCombos() {
  try {
    console.log('🎁 Seeding combo offers...\n');

    // First, get some products to create combos with
    const products = await Product.findAll({
      where: { isActive: true },
      attributes: ['id', 'name', 'price', 'unit', 'category']
    });

    if (products.length < 5) {
      console.log('❌ Not enough products found. Please seed products first.');
      return;
    }

    // Convert to plain objects for easier manipulation
    const productsData = products.map(p => p.get({ plain: true }));
    
    // Find specific products for combos
    const tomatoes = productsData.find(p => p.name.includes('Tomatoes'));
    const spinach = productsData.find(p => p.name.includes('Spinach'));
    const carrots = productsData.find(p => p.name.includes('Carrots'));
    const milk = productsData.find(p => p.name.includes('Milk'));
    const bananas = productsData.find(p => p.name.includes('Bananas'));
    const mangoes = productsData.find(p => p.name.includes('Mangoes'));
    const strawberries = productsData.find(p => p.name.includes('Strawberries'));
    const mint = productsData.find(p => p.name.includes('Mint'));

    const sampleCombos = [
      {
        name: 'Fresh Salad Combo',
        description: 'Perfect ingredients for a healthy fresh salad - includes organic tomatoes, spinach, and carrots with different quantities for optimal nutrition.',
        price: 95.00,
        discountPrice: 85.00,
        image: '/uploads/combos/fresh-salad-combo.jpg',
        isActive: true,
        items: [
          {
            productId: tomatoes?.id,
            quantity: 0.5,
            unit: 'kg'
          },
          {
            productId: spinach?.id,
            quantity: 2,
            unit: 'bundle'
          },
          {
            productId: carrots?.id,
            quantity: 0.25,
            unit: 'kg'
          }
        ]
      },
      {
        name: 'Breakfast Essentials',
        description: 'Start your day right with fresh milk, organic bananas, and seasonal strawberries - perfect portions for a nutritious breakfast.',
        price: 220.00,
        discountPrice: 199.00,
        image: '/uploads/combos/breakfast-essentials.jpg',
        isActive: true,
        items: [
          {
            productId: milk?.id,
            quantity: 1,
            unit: 'liter'
          },
          {
            productId: bananas?.id,
            quantity: 0.5,
            unit: 'dozen'
          },
          {
            productId: strawberries?.id,
            quantity: 0.25,
            unit: 'kg'
          }
        ]
      },
      {
        name: 'Smoothie Special',
        description: 'Create delicious smoothies with this perfect combination - includes seasonal mangoes, organic bananas, fresh milk, and aromatic mint.',
        price: 185.00,
        discountPrice: 165.00,
        image: '/uploads/combos/smoothie-special.jpg',
        isActive: true,
        items: [
          {
            productId: mangoes?.id,
            quantity: 0.5,
            unit: 'kg'
          },
          {
            productId: bananas?.id,
            quantity: 0.25,
            unit: 'dozen'
          },
          {
            productId: milk?.id,
            quantity: 0.5,
            unit: 'liter'
          },
          {
            productId: mint?.id,
            quantity: 1,
            unit: 'bundle'
          }
        ]
      },
      {
        name: 'Organic Veggie Pack',
        description: 'Premium organic vegetables bundle with varying weights - includes tomatoes, carrots, and spinach for healthy cooking.',
        price: 105.00,
        discountPrice: 95.00,
        image: '/uploads/combos/organic-veggie-pack.jpg',
        isActive: true,
        items: [
          {
            productId: tomatoes?.id,
            quantity: 0.75,
            unit: 'kg'
          },
          {
            productId: carrots?.id,
            quantity: 0.5,
            unit: 'kg'
          },
          {
            productId: spinach?.id,
            quantity: 3,
            unit: 'bundle'
          }
        ]
      },
      {
        name: 'Fruit Lovers Delight',
        description: 'A delightful mix of seasonal and regular fruits with different quantities - mangoes, bananas, and strawberries for the perfect fruit bowl.',
        price: 280.00,
        discountPrice: 249.00,
        image: '/uploads/combos/fruit-lovers-delight.jpg',
        isActive: true,
        items: [
          {
            productId: mangoes?.id,
            quantity: 0.75,
            unit: 'kg'
          },
          {
            productId: bananas?.id,
            quantity: 1,
            unit: 'dozen'
          },
          {
            productId: strawberries?.id,
            quantity: 0.5,
            unit: 'kg'
          }
        ]
      }
    ];

    let createdCount = 0;
    let skippedCount = 0;

    for (const comboData of sampleCombos) {
      try {
        // Filter out items with missing products
        const validItems = comboData.items.filter(item => item.productId);
        
        if (validItems.length === 0) {
          console.log(`⚠️ Skipping combo "${comboData.name}" - no valid products found`);
          skippedCount++;
          continue;
        }

        // Update items array with valid items only
        const comboToCreate = {
          ...comboData,
          items: validItems
        };

        const [combo, created] = await Combo.findOrCreate({
          where: { name: comboData.name },
          defaults: comboToCreate
        });

        if (created) {
          console.log(`✅ Created combo: ${comboData.name}`);
          console.log(`   • Items: ${validItems.length}`);
          console.log(`   • Price: ₹${comboData.price} (Discounted: ₹${comboData.discountPrice})`);
          createdCount++;
        } else {
          console.log(`🔄 Combo already exists: ${comboData.name}`);
          skippedCount++;
        }
      } catch (comboError) {
        console.error(`❌ Error creating combo "${comboData.name}":`, comboError.message);
        skippedCount++;
      }
    }

    console.log('\n📊 Summary:');
    console.log(`   • New combos created: ${createdCount}`);
    console.log(`   • Combos skipped: ${skippedCount}`);
    console.log(`   • Total combos processed: ${sampleCombos.length}`);

    console.log('\n🎉 Combo seeding completed successfully!');
    console.log('\n🎁 Available Combo Features:');
    console.log('   • Mixed item types (fruits, vegetables, dairy, herbs)');
    console.log('   • Different quantities and units (kg, liter, bundle, dozen)');
    console.log('   • Discount pricing for better value');
    console.log('   • Themed combinations (breakfast, salad, smoothie, etc.)');

  } catch (error) {
    console.error('❌ Combo seeding failed:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

// Run the seeding
seedCombos()
  .then(() => {
    console.log('\n✨ Combo seeding script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script execution failed:', error);
    process.exit(1);
  });
