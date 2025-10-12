const express = require('express');
const { body, validationResult } = require('express-validator');
/** @type {any} */
const Wishlist = require('../models/Wishlist');
/** @type {any} */
const Product = require('../models/Product');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/wishlist
// @desc    Get user's wishlist
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    let wishlist = await Wishlist.findOne({ where: { userId } });

    if (!wishlist) {
      wishlist = await Wishlist.create({ userId, items: [] });
    }

    // Get product details for wishlist items
    const wishlistData = wishlist.get({ plain: true });
    if (wishlistData.items && wishlistData.items.length > 0) {
      const productIds = wishlistData.items.map((/** @type {any} */ item) => item.productId);
      const products = await Product.findAll({
        where: { id: productIds, isActive: true },
        attributes: ['id', 'name', 'price', 'images', 'unit', 'stock', 'category', 'farm', 'ratings', 'discount']
      });
      
      // Add product details to wishlist items
      const productsData = products.map((/** @type {any} */ p) => p.get({ plain: true }));
      wishlistData.items = wishlistData.items.map((/** @type {any} */ item) => {
        const product = productsData.find((/** @type {any} */ p) => p.id === item.productId);
        return { ...item, product };
      }).filter((/** @type {any} */ item) => item.product); // Remove items with inactive products
      
      wishlist.set('items', wishlistData.items);
      await wishlist.save();
    }

    res.json({
      success: true,
      data: { wishlist: wishlistData }
    });

  } catch (error) {
    console.error('Get wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching wishlist'
    });
  }
});

// @route   POST /api/wishlist/add
// @desc    Add item to wishlist
// @access  Private
router.post('/add', authenticateToken, [
  body('productId').isUUID().withMessage('Invalid product ID')
], async (/** @type {any} */ req, /** @type {any} */ res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { productId } = req.body;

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

    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Get or create wishlist
    let wishlist = await Wishlist.findOne({ where: { userId } });
    if (!wishlist) {
      wishlist = await Wishlist.create({ userId, items: [] });
    }

    // Check if item already exists
    const wishlistData = wishlist.get({ plain: true });
    const existingItem = wishlistData.items?.find((/** @type {any} */ item) => item.productId === productId);
    if (existingItem) {
      return res.status(400).json({
        success: false,
        message: 'Item already in wishlist'
      });
    }

    // Use wishlist method to add item
    if (wishlist && typeof wishlist.addItem === 'function') {
      await wishlist.addItem(productId);
    }

    // Get updated wishlist with product details
    const updatedWishlist = await Wishlist.findOne({ where: { userId } });
    let responseData = null;
    
    if (updatedWishlist) {
      const updatedWishlistData = updatedWishlist.get({ plain: true });
      if (updatedWishlistData.items && updatedWishlistData.items.length > 0) {
        const productIds = updatedWishlistData.items.map((/** @type {any} */ item) => item.productId);
        const products = await Product.findAll({
          where: { id: productIds, isActive: true },
          attributes: ['id', 'name', 'price', 'images', 'unit', 'stock', 'category', 'farm', 'ratings', 'discount']
        });
        
        const productsData = products.map((/** @type {any} */ p) => p.get({ plain: true }));
        updatedWishlistData.items = updatedWishlistData.items.map((/** @type {any} */ item) => {
          const productDetail = productsData.find((/** @type {any} */ p) => p.id === item.productId);
          return { ...item, product: productDetail };
        });
      }
      responseData = updatedWishlistData;
    }

    res.json({
      success: true,
      message: 'Item added to wishlist successfully',
      data: { wishlist: responseData }
    });

  } catch (error) {
    console.error('Add to wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding item to wishlist'
    });
  }
});

// @route   DELETE /api/wishlist/remove/:productId
// @desc    Remove item from wishlist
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

    const wishlist = await Wishlist.findOne({ where: { userId } });
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'Wishlist not found'
      });
    }

    // Remove item from wishlist using wishlist method
    const initialLength = wishlist.items.length;
    await wishlist.removeItem(productId);
    
    if (wishlist.items.length === initialLength) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in wishlist'
      });
    }

    // Get updated wishlist with product details
    const updatedWishlist = await Wishlist.findOne({ where: { userId } });
    if (updatedWishlist && updatedWishlist.items.length > 0) {
      const productIds = updatedWishlist.items.map((/** @type {any} */ item) => item.productId);
      const products = await Product.findAll({
        where: { id: productIds, isActive: true },
        attributes: ['id', 'name', 'price', 'images', 'unit', 'stock', 'category', 'farm', 'ratings', 'discount']
      });
      
      updatedWishlist.items = updatedWishlist.items.map((/** @type {any} */ item) => {
        const productDetail = products.find((/** @type {any} */ p) => p.id === item.productId);
        return { ...item, product: productDetail };
      });
    }

    res.json({
      success: true,
      message: 'Item removed from wishlist successfully',
      data: { wishlist: updatedWishlist }
    });

  } catch (error) {
    console.error('Remove from wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while removing item from wishlist'
    });
  }
});

// @route   DELETE /api/wishlist/clear
// @desc    Clear entire wishlist
// @access  Private
router.delete('/clear', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const wishlist = await Wishlist.findOne({ where: { userId } });
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'Wishlist not found'
      });
    }

    await wishlist.clearWishlist();

    res.json({
      success: true,
      message: 'Wishlist cleared successfully',
      data: { wishlist }
    });

  } catch (error) {
    console.error('Clear wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while clearing wishlist'
    });
  }
});

// @route   GET /api/wishlist/count
// @desc    Get wishlist items count
// @access  Private
router.get('/count', authenticateToken, async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const wishlist = await Wishlist.findOne({ where: { userId } });
    const count = wishlist ? wishlist.totalItems : 0;

    res.json({
      success: true,
      data: { count }
    });

  } catch (error) {
    console.error('Get wishlist count error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching wishlist count'
    });
  }
});

module.exports = router;
