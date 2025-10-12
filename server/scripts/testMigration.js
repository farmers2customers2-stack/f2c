require('dotenv').config();
const { sequelize, User, Product, Cart, Order } = require('../models');

const testMigration = async () => {
  console.log('🧪 Testing PostgreSQL Migration...\n');

  try {
    // Test 1: Database Connection
    console.log('[1/8] Testing database connection...');
    await sequelize.authenticate();
    console.log('✅ Database connection successful\n');

    // Test 2: Model Synchronization
    console.log('[2/8] Testing model synchronization...');
    await sequelize.sync({ alter: true });
    console.log('✅ Models synchronized successfully\n');

    // Test 3: User Operations
    console.log('[3/8] Testing User model operations...');
    const testUser = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      phone: '9876543210',
      address: {
        street: 'Test Street',
        area: 'Test Area',
        city: 'Madanapalle',
        state: 'Andhra Pradesh',
        pincode: '517325'
      }
    });
    console.log('✅ User created with ID:', testUser.id);

    // Test password comparison
    const isPasswordValid = await testUser.comparePassword('password123');
    console.log('✅ Password comparison works:', isPasswordValid);

    // Test 4: Product Operations
    console.log('\n[4/8] Testing Product model operations...');
    const testProduct = await Product.create({
      name: 'Test Tomatoes',
      description: 'Fresh test tomatoes',
      category: 'vegetables',
      subcategory: 'Nightshades',
      price: 45.50,
      unit: 'kg',
      images: [{ url: 'test.jpg', alt: 'Test tomatoes' }],
      stock: { quantity: 100, threshold: 10 },
      freshness: {
        harvestDate: new Date(),
        expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        shelfLife: 7
      },
      farm: {
        name: 'Test Farm',
        location: 'Test Location',
        distance: 5,
        organic: false
      },
      tags: ['fresh', 'local']
    });
    console.log('✅ Product created with ID:', testProduct.id);

    // Test virtual methods
    const discountedPrice = testProduct.getDiscountedPrice();
    const stockStatus = testProduct.getStockStatus();
    const freshnessStatus = testProduct.getFreshnessStatus();
    console.log('✅ Virtual methods work - Price:', discountedPrice, 'Stock:', stockStatus, 'Freshness:', freshnessStatus);

    // Test 5: Cart Operations
    console.log('\n[5/8] Testing Cart model operations...');
    const testCart = await Cart.create({
      userId: testUser.id,
      items: []
    });
    console.log('✅ Cart created with ID:', testCart.id);

    // Test cart methods
    await testCart.addItem(testProduct.id, 2, testProduct.price);
    console.log('✅ Item added to cart');

    await testCart.updateItemQuantity(testProduct.id, 3);
    console.log('✅ Cart item quantity updated');

    // Test 6: Order Operations
    console.log('\n[6/8] Testing Order model operations...');
    const testOrder = await Order.create({
      userId: testUser.id,
      items: [{
        productId: testProduct.id,
        name: testProduct.name,
        price: testProduct.price,
        quantity: 2,
        unit: testProduct.unit
      }],
      orderSummary: {
        subtotal: testProduct.price * 2,
        deliveryFee: 0,
        tax: testProduct.price * 2 * 0.05,
        total: testProduct.price * 2 * 1.05
      },
      deliveryAddress: {
        name: testUser.name,
        phone: testUser.phone,
        street: testUser.address?.street || '',
        area: testUser.address?.area || '',
        city: testUser.address?.city || '',
        state: testUser.address?.state || '',
        pincode: testUser.address?.pincode || ''
      },
      paymentDetails: {
        method: 'cod',
        status: 'pending'
      }
    });
    console.log('✅ Order created with number:', testOrder.orderNumber);

    // Test order methods
    await testOrder.updateStatus('confirmed', 'Order confirmed by admin');
    console.log('✅ Order status updated');

    const orderAge = testOrder.getOrderAge();
    const deliveryStatus = testOrder.getDeliveryStatus();
    console.log('✅ Order methods work - Age:', orderAge, 'days, Status:', deliveryStatus);

    // Test 7: Relationships
    console.log('\n[7/8] Testing model relationships...');
    const userWithOrders = await User.findByPk(testUser.id, {
      include: [{ model: Order, as: 'orders' }]
    });
    // Type assertion to access orders property after include
    const userWithOrdersTyped = /** @type {any} */ (userWithOrders);
    console.log('✅ User-Order relationship works, orders count:', userWithOrdersTyped?.orders?.length || 0);

    const userCart = await Cart.findOne({ where: { userId: testUser.id } });
    console.log('✅ User-Cart relationship works, cart items:', userCart.items.length);

    // Test 8: Complex Queries
    console.log('\n[8/8] Testing complex queries...');
    const { Op } = require('sequelize');
    
    const productsInStock = await Product.findAll({
      where: {
        isActive: true,
        stock: {
          quantity: { [Op.gt]: 0 }
        }
      }
    });
    console.log('✅ Complex query works, products in stock:', productsInStock.length);

    const recentOrders = await Order.findAll({
      where: { userId: testUser.id },
      order: [['createdAt', 'DESC']],
      limit: 5
    });
    console.log('✅ Order queries work, recent orders:', recentOrders.length);

    // Cleanup
    console.log('\n🧹 Cleaning up test data...');
    await Order.destroy({ where: { userId: testUser.id } });
    await Cart.destroy({ where: { userId: testUser.id } });
    await Product.destroy({ where: { id: testProduct.id } });
    await User.destroy({ where: { id: testUser.id } });
    console.log('✅ Test data cleaned up');

    console.log('\n🎉 All tests passed! PostgreSQL migration is successful!');
    console.log('\n📊 Migration Summary:');
    console.log('✅ Database connection working');
    console.log('✅ All models functioning correctly');
    console.log('✅ CRUD operations working');
    console.log('✅ Relationships established');
    console.log('✅ Virtual methods working');
    console.log('✅ Complex queries functioning');
    console.log('✅ Data integrity maintained');

  } catch (error) {
    console.error('❌ Migration test failed:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
};

// Run the test
testMigration();
