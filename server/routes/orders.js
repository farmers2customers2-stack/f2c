// @ts-check
const express = require('express');
const { body, validationResult } = require('express-validator');
/** @type {any} */
const Order = require('../models/Order');
/** @type {any} */
const Cart = require('../models/Cart');
/** @type {any} */
const Product = require('../models/Product');
/** @type {any} */
const User = require('../models/User');
const { authenticateToken, requireAdmin, requireStaff } = require('../middleware/auth');

/**
 * @typedef {import('express').Request} Request
 * @typedef {import('express').Response} Response
 */

const router = express.Router();

// @route   POST /api/orders
// @desc    Create a new order
// @access  Private
router.post('/', authenticateToken, [
  body('deliveryAddress.name').trim().notEmpty().withMessage('Delivery name is required'),
  body('deliveryAddress.phone').matches(/^[6-9]\d{9}$/).withMessage('Valid phone number is required'),
  body('deliveryAddress.street').trim().notEmpty().withMessage('Street address is required'),
  body('deliveryAddress.area').trim().notEmpty().withMessage('Area is required'),
  body('deliveryAddress.pincode').matches(/^[1-9][0-9]{5}$/).withMessage('Valid pincode is required'),
  body('paymentMethod').isIn(['cod', 'online', 'upi']).withMessage('Invalid payment method')
], 
/**
 * @param {Request} req
 * @param {Response} res
 */
async (req, res) => {
  try {
    console.log('Order creation started for user:', req.user?.id);
    console.log('Request body:', JSON.stringify(req.body, null, 2));

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { deliveryAddress, paymentMethod, customerNotes } = req.body;
    console.log('Extracted data:', { deliveryAddress, paymentMethod, customerNotes });

    // Get user's cart
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const cart = await Cart.findOne({ where: { userId } });
    console.log('Cart found:', cart ? 'Yes' : 'No');

    if (!cart) {
      console.log('No cart found for user:', userId);
      return res.status(400).json({
        success: false,
        message: 'Cart not found'
      });
    }

    const cartData = cart.get({ plain: true });
    console.log('Cart data:', JSON.stringify(cartData, null, 2));
    
    if (!cartData.items || cartData.items.length === 0) {
      console.log('Cart is empty');
      return res.status(400).json({
        success: false,
        message: 'Cart is empty'
      });
    }

    // Get product details and verify stock availability
    const productIds = cartData.items.map((/** @type {any} */ item) => item.productId);
    const products = await Product.findAll({
      where: { id: productIds, isActive: true }
    });

    // Verify all products are available and in stock
    const productsData = products.map((/** @type {any} */ p) => p.get({ plain: true }));
    for (const item of cartData.items) {
      const product = productsData.find((/** @type {any} */ p) => p.id === item.productId);
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Product is no longer available`
        });
      }

      if (product.stock.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Only ${product.stock.quantity} available`
        });
      }
    }

    // Calculate order summary
    const subtotal = cartData.items.reduce((/** @type {number} */ sum, /** @type {any} */ item) => 
      sum + (item.price * item.quantity), 0
    );

    const deliveryFee = subtotal >= 500 ? 0 : 50; // Free delivery above ₹500
    const tax = subtotal * 0.05; // 5% tax
    const total = subtotal + deliveryFee + tax;

    // Create order items with product details
    const orderItems = cartData.items.map((/** @type {any} */ item) => {
      const product = productsData.find((/** @type {any} */ p) => p.id === item.productId);
      return {
        productId: item.productId,
        name: product.name,
        price: item.price,
        quantity: item.quantity,
        unit: product.unit,
        image: product.images[0]?.url || '',
        subtotal: item.price * item.quantity
      };
    });

    // Generate order number manually if hook fails
    const date = new Date();
    const dateStr = date.getFullYear().toString().slice(-2) + 
                   (date.getMonth() + 1).toString().padStart(2, '0') + 
                   date.getDate().toString().padStart(2, '0');
    const orderNumber = `MFM${dateStr}${Math.floor(Math.random() * 9999).toString().padStart(4, '0')}`;

    console.log('Creating order with data:', {
      userId,
      orderNumber,
      itemsCount: orderItems.length,
      orderSummary: { subtotal, deliveryFee, tax, total },
      paymentMethod,
      customerNotes
    });

    const order = await Order.create({
      userId: userId,
      orderNumber: orderNumber,
      items: orderItems,
      orderSummary: {
        subtotal,
        deliveryFee,
        tax,
        total
      },
      deliveryAddress: {
        ...deliveryAddress,
        city: deliveryAddress.city || 'Madanapalle',
        state: deliveryAddress.state || 'Andhra Pradesh'
      },
      paymentDetails: {
        method: paymentMethod,
        status: 'pending'
      },
      deliveryDetails: {
        expectedDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Next day delivery
        coldChain: cartData.items.some((/** @type {any} */ item) => {
          const product = products.find((/** @type {any} */ p) => p.id === item.productId);
          return product && ['dairy', 'fruits'].includes(product.category);
        })
      },
      orderStatus: 'pending',
      timeline: [{
        status: 'pending',
        timestamp: new Date(),
        note: 'Order placed successfully'
      }],
      customerNotes
    });

    console.log('Order created successfully:', order.id);

    // Update product stock
    for (const item of cartData.items) {
      const product = products.find((/** @type {any} */ p) => p.id === item.productId);
      if (product && product.stock) {
        const newStock = { ...product.stock };
        newStock.quantity -= item.quantity;
        await Product.update(
          { stock: newStock },
          { where: { id: item.productId } }
        );
      }
    }

    // Clear cart
    await cart.clearCart();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: { order }
    });

  } catch (error) {
    console.error('Create order error:', error);
    console.error('Error stack:', error.stack);
    console.error('Error details:', {
      message: error.message,
      name: error.name,
      userId: req.user?.id,
      deliveryAddress: req.body.deliveryAddress
    });
    
    res.status(500).json({
      success: false,
      message: 'Server error while creating order',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/orders
// @desc    Get user's orders
// @access  Private
/**
 * @param {Request} req
 * @param {Response} res
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    /** @type {any} */
    const where = { userId };
    if (status) where.orderStatus = String(status);

    const offset = (parseInt(String(page)) - 1) * parseInt(String(limit));

    const { count: totalOrders, rows: orders } = await Order.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      offset,
      limit: parseInt(String(limit)),
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email']
      }]
    });

    const totalPages = Math.ceil(totalOrders / parseInt(String(limit)));

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: parseInt(String(page)),
          totalPages,
          totalOrders,
          hasNextPage: parseInt(String(page)) < totalPages,
          hasPrevPage: parseInt(String(page)) > 1
        }
      }
    });

  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching orders'
    });
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order by ID
// @access  Private
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const order = await Order.findOne({
      where: {
        id: req.params.id,
        userId: userId
      }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      data: { order }
    });

  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order'
    });
  }
});

// @route   PUT /api/orders/:id/cancel
// @desc    Cancel an order
// @access  Private
router.put('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const order = await Order.findOne({
      where: {
        id: req.params.id,
        userId: userId
      }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (!['pending', 'confirmed'].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled at this stage'
      });
    }

    // Update order status
    await order.updateStatus('cancelled', 'Order cancelled by customer');

    // Restore product stock
    for (const item of order.items) {
      const product = await Product.findByPk(item.product);
      if (product) {
        await product.increment('stock', { by: item.quantity });
      }
    }

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: { order }
    });

  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while cancelling order'
    });
  }
});

// @route   POST /api/orders/:id/freshness-report
// @desc    Submit freshness report for delivered order
// @access  Private
router.post('/:id/freshness-report', authenticateToken, [
  body('overallRating').isInt({ min: 1, max: 5 }).withMessage('Overall rating must be between 1 and 5'),
  body('items').isArray().withMessage('Items must be an array'),
  body('items.*.product').isUUID().withMessage('Invalid product ID'),
  body('items.*.freshnessRating').isInt({ min: 1, max: 5 }).withMessage('Freshness rating must be between 1 and 5')
], async (/** @type {any} */ req, /** @type {any} */ res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { overallRating, items } = req.body;

    const order = await Order.findOne({
      where: {
        id: req.params.id,
        userId: userId,
        orderStatus: 'delivered'
      }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or not delivered yet'
      });
    }

    if (order.freshnessReport.submittedAt) {
      return res.status(400).json({
        success: false,
        message: 'Freshness report already submitted for this order'
      });
    }

    // Update order with freshness report
    order.freshnessReport = {
      overallRating,
      items,
      submittedAt: new Date()
    };

    await order.save();

    res.json({
      success: true,
      message: 'Freshness report submitted successfully',
      data: { order }
    });

  } catch (error) {
    console.error('Submit freshness report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while submitting freshness report'
    });
  }
});

// Admin routes

// @route   GET /api/orders/admin/all
// @desc    Get all orders (Admin only)
// @access  Private/Admin
router.get('/admin/all', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;

    /** @type {any} */
    const whereClause = {};
    if (status) whereClause.orderStatus = status;

    if (search) {
      whereClause[require('sequelize').Op.or] = [
        { orderNumber: { [require('sequelize').Op.iLike]: `%${search}%` } },
        { 'deliveryAddress.name': { [require('sequelize').Op.iLike]: `%${search}%` } },
        { 'deliveryAddress.phone': { [require('sequelize').Op.iLike]: `%${search}%` } }
      ];
    }

    const offset = (parseInt(String(page)) - 1) * parseInt(String(limit));

    const { count: totalOrders, rows: orders } = await Order.findAndCountAll({
      where: whereClause,
      order: [['createdAt', 'DESC']],
      offset,
      limit: parseInt(String(limit)),
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email']
      }]
    });

    const totalPages = Math.ceil(totalOrders / parseInt(String(limit)));

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: parseInt(String(page)),
          totalPages,
          totalOrders,
          hasNextPage: parseInt(String(page)) < totalPages,
          hasPrevPage: parseInt(String(page)) > 1
        }
      }
    });

  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching orders'
    });
  }
});

// @route   PUT /api/orders/admin/:id/status
// @desc    Update order status (Admin/Staff only)
// @access  Private/Staff
router.put('/admin/:id/status', authenticateToken, requireStaff, [
  body('status').isIn(['pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered', 'cancelled']),
  body('note').optional().trim()
], async (/** @type {import('express').Request} */ req, /** @type {import('express').Response} */ res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { status, note } = req.body;

    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    await order.updateStatus(status, note);

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: { order }
    });

  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating order status'
    });
  }
});

module.exports = router;
