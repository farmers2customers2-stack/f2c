// @ts-check
/// <reference path="../types/express.d.ts" />

const express = require('express');
const { body, validationResult } = require('express-validator');
const { Cart, Product } = require('../models');
const { authenticateToken } = require('../middleware/auth');

/**
 * @typedef {import('express').Request} Request
 * @typedef {import('express').Response} Response
 */

const router = express.Router();

// Type definitions for better IDE support
/**
 * @typedef {Object} CartItem
 * @property {string} productId
 * @property {number} quantity
 * @property {number} price
 * @property {Date} addedAt
 * @property {Object} [product]
 */

/**
 * @typedef {Object} AuthenticatedRequest
 * @property {Object} user
 * @property {string} user.id
 * @property {string} user.email
 * @property {string} user.name
 * @property {string} user.role
 */

// @route   GET /api/cart
// @desc    Get user's cart
// @access  Private
/**
 * @param {Request} req
 * @param {Response} res
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    let cart = await Cart.findOne({ where: { userId } });

    if (!cart) {
      cart = await Cart.create({ userId, items: [] });
    }

    // Get product details for cart items
    const cartData = cart.get({ plain: true });
    if (cartData.items && cartData.items.length > 0) {
      const productIds = cartData.items.map((/** @type {any} */ item) => item.productId);
      const products = await Product.findAll({
        where: { id: productIds, isActive: true },
        attributes: ['id', 'name', 'price', 'images', 'unit', 'stock', 'category', 'farm']
      });
      
      // Add product details to cart items
      const productsData = products.map((/** @type {any} */ p) => p.get({ plain: true }));
      cartData.items = cartData.items.map((/** @type {any} */ item) => {
        const product = productsData.find((/** @type {any} */ p) => p.id === item.productId);
        return { ...item, product };
      }).filter((/** @type {any} */ item) => item.product); // Remove items with inactive products
      
      cart.set('items', cartData.items);
      await cart.save();
    }

    res.json({
      success: true,
      data: { cart: cart.get({ plain: true }) }
    });

  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching cart'
    });
  }
});

/**
 * @route POST /api/cart/add
 * @desc Add item to cart
 * @access Private
 * @param {AuthenticatedRequest} req
 * @param {express.Response} res
 */
router.post('/add', authenticateToken, [
  body('productId').isUUID().withMessage('Invalid product ID'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
], 
/**
 * @param {Request} req
 * @param {Response} res
 */
async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const { productId, quantity } = req.body;

    // Check if product exists and is active
    const product = await Product.findOne({ 
      where: { id: productId, isActive: true }
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or unavailable'
      });
    }

    // Check stock availability
    const productData = product.get({ plain: true });
    if (productData.stock && productData.stock.quantity < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${productData.stock.quantity} items available in stock`
      });
    }

    // Get or create cart
    let cart = await Cart.findOne({ where: { userId } });
    if (!cart) {
      cart = await Cart.create({ userId, items: [] });
    }

    // Calculate discounted price if discount exists
    let price = parseFloat(productData.price) || 0;
    if (productData.discount && productData.discount.percentage > 0) {
      price = price * (1 - productData.discount.percentage / 100);
    }
    
    // Use cart method to add item
    if (cart && typeof cart.addItem === 'function') {
      await cart.addItem(productId, quantity, price);
    }

    // Get updated cart with product details
    const updatedCart = await Cart.findOne({ where: { userId } });
    if (updatedCart) {
      const cartData = updatedCart.get({ plain: true });
      if (cartData.items && cartData.items.length > 0) {
        const productIds = cartData.items.map((/** @type {any} */ item) => item.productId);
        const products = await Product.findAll({
          where: { id: productIds, isActive: true },
          attributes: ['id', 'name', 'price', 'images', 'unit', 'stock', 'category', 'farm']
        });
        
        const productsData = products.map((/** @type {any} */ p) => p.get({ plain: true }));
        cartData.items = cartData.items.map((/** @type {any} */ item) => {
          const productDetail = productsData.find((/** @type {any} */ p) => p.id === item.productId);
          return { ...item, product: productDetail };
        });
      }
      
      res.json({
        success: true,
        message: 'Item added to cart successfully',
        data: { cart: cartData }
      });
    } else {
      res.json({
        success: true,
        message: 'Item added to cart successfully',
        data: { cart: cart.get({ plain: true }) }
      });
    }

  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding item to cart'
    });
  }
});

/**
 * @route PUT /api/cart/update
 * @desc Update item quantity in cart
 * @access Private
 * @param {AuthenticatedRequest} req
 * @param {express.Response} res
 */
router.put('/update', authenticateToken, [
  body('productId').isUUID().withMessage('Invalid product ID'),
  body('quantity').isInt({ min: 0 }).withMessage('Quantity must be non-negative')
], 
/**
 * @param {Request} req
 * @param {Response} res
 */
async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { productId, quantity } = req.body;
    
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const cart = await Cart.findOne({ where: { userId } });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    if (quantity === 0) {
      // Remove item from cart
      if (cart && typeof cart.removeItem === 'function') {
        await cart.removeItem(productId);
      }
    } else {
      // Check product stock
      const product = await Product.findByPk(productId);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found or unavailable'
        });
      }

      const productData = product.get({ plain: true });
      if (!productData.isActive) {
        return res.status(404).json({
          success: false,
          message: 'Product not found or unavailable'
        });
      }

      if (productData.stock && quantity > productData.stock.quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${productData.stock.quantity} items available in stock`
        });
      }

      // Update item quantity using cart method
      if (cart && typeof cart.updateItemQuantity === 'function') {
        await cart.updateItemQuantity(productId, quantity);
      }
    }

    // Get updated cart with product details
    const updatedCart = await Cart.findOne({ where: { userId } });
    if (updatedCart) {
      const cartData = updatedCart.get({ plain: true });
      if (cartData.items && cartData.items.length > 0) {
        const productIds = cartData.items.map((/** @type {any} */ item) => item.productId);
        const products = await Product.findAll({
          where: { id: productIds, isActive: true },
          attributes: ['id', 'name', 'price', 'images', 'unit', 'stock', 'category', 'farm']
        });
        
        const productsData = products.map((/** @type {any} */ p) => p.get({ plain: true }));
        cartData.items = cartData.items.map((/** @type {any} */ item) => {
          const productDetail = productsData.find((/** @type {any} */ p) => p.id === item.productId);
          return { ...item, product: productDetail };
        });
      }
      
      res.json({
        success: true,
        message: 'Cart updated successfully',
        data: { cart: cartData }
      });
    } else {
      res.json({
        success: true,
        message: 'Cart updated successfully',
        data: { cart: null }
      });
    }

  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating cart'
    });
  }
});

// @route   DELETE /api/cart/remove/:productId
// @desc    Remove item from cart
// @access  Private
router.delete('/remove/:productId', authenticateToken, async (req, res) => {
  try {
    const { productId } = req.params;

    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const cart = await Cart.findOne({ where: { userId } });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    // Remove item from cart using cart method
    const cartData = cart.get({ plain: true });
    const initialLength = cartData.items ? cartData.items.length : 0;
    if (cart && typeof cart.removeItem === 'function') {
      await cart.removeItem(productId);
    }
    
    const updatedCartData = cart.get({ plain: true });
    if (updatedCartData.items && updatedCartData.items.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart'
      });
    }

    // Get updated cart with product details
    const updatedCart = await Cart.findOne({ where: { userId } });
    let responseCartData = null;
    
    if (updatedCart) {
      const cartData = updatedCart.get({ plain: true });
      if (cartData.items && cartData.items.length > 0) {
        const productIds = cartData.items.map((/** @type {any} */ item) => item.productId);
        const products = await Product.findAll({
          where: { id: productIds, isActive: true },
          attributes: ['id', 'name', 'price', 'images', 'unit', 'stock', 'category', 'farm']
        });
        
        const productsData = products.map((/** @type {any} */ p) => p.get({ plain: true }));
        cartData.items = cartData.items.map((/** @type {any} */ item) => {
          const productDetail = productsData.find((/** @type {any} */ p) => p.id === item.productId);
          return { ...item, product: productDetail };
        });
      }
      responseCartData = cartData;
    }

    res.json({
      success: true,
      message: 'Item removed from cart successfully',
      data: { cart: responseCartData }
    });

  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while removing item from cart'
    });
  }
});

/**
 * @route DELETE /api/cart/clear
 * @desc Clear entire cart
 * @access Private
 * @param {AuthenticatedRequest} req
 * @param {express.Response} res
 */
router.delete('/clear', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const cart = await Cart.findOne({ where: { userId } });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    if (cart && typeof cart.clearCart === 'function') {
      await cart.clearCart();
    }

    res.json({
      success: true,
      message: 'Cart cleared successfully',
      data: { cart }
    });

  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while clearing cart'
    });
  }
});

/**
 * @route GET /api/cart/count
 * @desc Get cart items count
 * @access Private
 * @param {AuthenticatedRequest} req
 * @param {express.Response} res
 */
router.get('/count', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const cart = await Cart.findOne({ where: { userId } });
    const cartData = cart ? cart.get({ plain: true }) : null;
    const count = cartData ? cartData.totalItems || 0 : 0;

    res.json({
      success: true,
      data: { count }
    });

  } catch (error) {
    console.error('Get cart count error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching cart count'
    });
  }
});

module.exports = router;
