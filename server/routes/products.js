const express = require('express');
const { body, query, validationResult } = require('express-validator');
/** @type {any} */
const Product = require('../models/Product');
const { authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');
const { Op } = require('sequelize');
const { sequelize } = require('../models');

const router = express.Router();

// @route   GET /api/products
// @desc    Get all products with filtering, sorting, and pagination
// @access  Public
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('category').optional().isIn(['vegetables', 'fruits', 'dairy', 'herbs', 'organic']),
  query('sortBy').optional().isIn(['name', 'price', 'ratings', 'createdAt', 'bestSeller']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
  query('minPrice').optional().isFloat({ min: 0 }),
  query('maxPrice').optional().isFloat({ min: 0 }),
  query('organic').optional().isBoolean(),
  query('seasonal').optional().isBoolean(),
  query('bestSeller').optional().isBoolean(),
  query('inStock').optional().isBoolean(),
  query('search').optional().isString()
], optionalAuth, async (/** @type {any} */ req, /** @type {any} */ res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
        errors: errors.array()
      });
    }

    // Parse query parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const offset = (page - 1) * limit;
    const category = req.query.category;
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder || 'desc';
    const minPrice = req.query.minPrice ? parseFloat(req.query.minPrice) : null;
    const maxPrice = req.query.maxPrice ? parseFloat(req.query.maxPrice) : null;
    const organic = req.query.organic === 'true';
    const seasonal = req.query.seasonal === 'true';
    const bestSeller = req.query.bestSeller === 'true';
    const inStock = req.query.inStock !== 'false'; // Default to true
    const search = req.query.search;

    // Build where clause with proper typing
    /** @type {any} */
    const whereClause = {
      isActive: true
    };

    // Category filter
    if (category) {
      whereClause.category = category;
    }

    // Price range filter
    if (minPrice !== null || maxPrice !== null) {
      whereClause.price = {};
      if (minPrice !== null) whereClause.price[Op.gte] = minPrice;
      if (maxPrice !== null) whereClause.price[Op.lte] = maxPrice;
    }

    // Special filters
    if (organic) {
      const organicCondition = sequelize.where(sequelize.json('farm.organic'), true);
      if (whereClause[Op.and]) {
        // If Op.and exists, ensure it's an array and push
        if (Array.isArray(whereClause[Op.and])) {
          whereClause[Op.and].push(organicCondition);
        } else {
          whereClause[Op.and] = [whereClause[Op.and], organicCondition];
        }
      } else {
        whereClause[Op.and] = [organicCondition];
      }
    }

    if (seasonal) {
      whereClause.seasonal = true;
    }

    if (bestSeller) {
      whereClause.bestSeller = true;
    }

    // Stock filter - using JSON path for SQLite
    if (inStock) {
      const stockCondition = sequelize.where(
        sequelize.json('stock.quantity'),
        Op.gt,
        0
      );
      if (whereClause[Op.and]) {
        if (Array.isArray(whereClause[Op.and])) {
          whereClause[Op.and].push(stockCondition);
        } else {
          whereClause[Op.and] = [whereClause[Op.and], stockCondition];
        }
      } else {
        whereClause[Op.and] = [stockCondition];
      }
    }

    // Search filter - use LIKE for SQLite compatibility (case-insensitive via lower())
    if (search) {
      const likeQuery = `%${search}%`;
      whereClause[Op.or] = [
        sequelize.where(sequelize.fn('lower', sequelize.col('name')), {
          [Op.like]: likeQuery.toLowerCase()
        }),
        sequelize.where(sequelize.fn('lower', sequelize.col('description')), {
          [Op.like]: likeQuery.toLowerCase()
        }),
        sequelize.where(sequelize.fn('lower', sequelize.col('category')), {
          [Op.like]: likeQuery.toLowerCase()
        }),
        sequelize.where(sequelize.fn('lower', sequelize.col('subcategory')), {
          [Op.like]: likeQuery.toLowerCase()
        })
      ];
    }

    // Build order clause
    let orderClause;
    if (sortBy === 'ratings') {
      orderClause = [[sequelize.json('ratings.average'), sortOrder.toUpperCase()]];
    } else {
      orderClause = [[sortBy, sortOrder.toUpperCase()]];
    }

    // Fetch products with pagination
    const { count, rows: products } = await Product.findAndCountAll({
      where: whereClause,
      order: orderClause,
      limit,
      offset,
      distinct: true
    });

    const totalPages = Math.ceil(count / limit);

    return res.json({
      success: true,
      data: {
        products,
        pagination: {
          currentPage: page,
          totalPages,
          totalProducts: count,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Get products error:', errorMessage);
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching products',
      error: errorMessage
    });
  }
});

// @route   GET /api/products/categories
// @desc    Get all product categories and subcategories
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    // Simplified categories using plain query per Sequelize limitations in some dialects
    const categoriesRaw = await Product.findAll({
      where: { isActive: true },
      attributes: ['category', 'subcategory']
    });
    const map = new Map();
    for (const p of categoriesRaw) {
      const cat = p.category;
      const sub = p.subcategory;
      if (!map.has(cat)) map.set(cat, { count: 0, subcategories: new Set() });
      const entry = map.get(cat);
      entry.count += 1;
      if (sub) entry.subcategories.add(sub);
    }
    const categories = Array.from(map.entries()).map(([category, v]) => ({
      category,
      subcategories: Array.from(v.subcategories),
      count: v.count
    }));

    res.json({
      success: true,
      data: { categories }
    });

  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching categories'
    });
  }
});

// @route   GET /api/products/featured
// @desc    Get featured products (best sellers, seasonal, etc.)
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    console.log('Fetching featured products...');

    // First get all active products
    const allProducts = await Product.findAll({
      where: { isActive: true },
      order: [['createdAt', 'DESC']],
      raw: true, // Get plain JSON objects instead of Sequelize instances
      attributes: {
        include: [
          // Explicitly include all fields to ensure they're available
          'id', 'name', 'description', 'category', 'subcategory',
          'price', 'unit', 'images', 'ratings', 'stock', 'farm',
          'isActive', 'bestSeller', 'seasonal', 'createdAt', 'updatedAt'
        ]
      }
    });

    if (!allProducts || allProducts.length === 0) {
      console.warn('No active products found');
      return res.json({
        success: true,
        data: {
          bestSellers: [],
          seasonal: [],
          organic: [],
          newArrivals: []
        }
      });
    }

    console.log(`Found ${allProducts.length} active products`);

    // Helper function to safely check farm.organic
    /**
     * @typedef {Object} ProductWithFarm
     * @property {string|Object} farm
     * @property {string} id
     * @property {boolean} [bestSeller]
     * @property {boolean} [seasonal]
     */

    /**
     * @typedef {Object} Farm
     * @property {boolean} [organic]
     * @property {string} [name]
     * @property {string} [location]
     */

    /**
     * @param {ProductWithFarm} product
     * @returns {boolean}
     */
    const isOrganic = (product) => {
      try {
        if (!product.farm) return false;

        // Parse farm if it's a string
        /** @type {Farm|string} */
        let farm = product.farm;
        if (typeof farm === 'string') {
          try {
            farm = JSON.parse(farm);
          } catch (e) {
            console.warn(`Could not parse farm data for product ${product.id}:`, farm);
            return false;
          }
        }

        // Check if farm is an object and has organic property
        return !!(farm && typeof farm === 'object' && farm.organic === true);
      } catch (e) {
        console.error('Error checking organic status for product:', product.id, e);
        return false;
      }
    };

    // Manually filter and slice the results
    const bestSellers = allProducts
      .filter((/** @type {import('../models/Product').ProductInstance} */ p) => p.bestSeller)
      .slice(0, 8);

    const seasonal = allProducts
      .filter((/** @type {import('../models/Product').ProductInstance} */ p) => p.seasonal)
      .slice(0, 6);

    const organic = allProducts
      .filter((/** @type {import('../models/Product').ProductInstance} */ p) => isOrganic(p))
      .slice(0, 6);

    const newArrivals = allProducts.slice(0, 8);

    console.log('Featured products count:', {
      bestSellers: bestSellers.length,
      seasonal: seasonal.length,
      organic: organic.length,
      newArrivals: newArrivals.length
    });

    res.json({
      success: true,
      data: {
        bestSellers,
        seasonal,
        organic,
        newArrivals
      }
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    const errorStack = error instanceof Error ? error.stack : undefined;
    const errorName = error instanceof Error ? error.name : 'UnknownError';

    console.error('Get featured products error:', {
      message: errorMessage,
      stack: errorStack,
      name: errorName,
      error
    });

    res.status(500).json({
      success: false,
      message: 'Server error while fetching featured products',
      error: process.env.NODE_ENV === 'development' ? errorMessage : undefined
    });
  }
});

// @route   GET /api/products/:id
// @desc    Get single product by ID
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product || !product.isActive) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const relatedProducts = await Product.findAll({
      where: { category: product.category, isActive: true, id: { [Op.ne]: product.id } },
      limit: 4
    });

    res.json({ success: true, data: { product, relatedProducts } });
  } catch (/** @type {any} */ error) {
    console.error('Error fetching products:', error);
    // Log the full error stack for debugging
    if (error instanceof Error) {
      console.error('Error stack:', error.stack);
    }
    // If this is a Sequelize error, log its details
    if (error.name === 'SequelizeDatabaseError') {
      const sequelizeError = error;
      console.error('Sequelize Database Error:', sequelizeError.original);
      if (sequelizeError.original && 'detail' in sequelizeError.original) {
        console.error('Sequelize Database Error details:', sequelizeError.original.detail);
      }
    }
    res.status(500).json({
      success: false,
      message: 'Server error while fetching products',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   POST /api/products
// @desc    Create a new product (Admin only)
router.post('/', authenticateToken, requireAdmin, [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('description').trim().notEmpty().withMessage('Product description is required'),
  body('category').isIn(['vegetables', 'fruits', 'dairy', 'herbs', 'organic']),
  body('subcategory').trim().notEmpty().withMessage('Subcategory is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('unit').isIn(['kg', 'gram', 'liter', 'ml', 'piece', 'dozen', 'bundle']),
  body('stock.quantity').isInt({ min: 0 }).withMessage('Stock quantity must be non-negative'),
  body('stock.threshold').optional().isInt({ min: 1 }).withMessage('Stock threshold must be positive'),
  body('farm.name').trim().notEmpty().withMessage('Farm name is required'),
  body('farm.location').trim().notEmpty().withMessage('Farm location is required'),
  body('farm.organic').optional().isBoolean().withMessage('Organic must be a boolean'),
  body('isActive').optional().isBoolean(),
  body('isFeatured').optional().isBoolean(),
  body('bestSeller').optional().isBoolean(),
  body('seasonal').optional().isBoolean()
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

    const product = await Product.create(req.body);
    res.status(201).json({ success: true, message: 'Product created successfully', data: { product } });

  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating product'
    });
  }
});

// @route   PUT /api/products/:id
// @desc    Update a product (Admin only)
// @access  Private/Admin
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    await product.update(req.body);

    res.json({ success: true, message: 'Product updated successfully', data: { product } });

  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating product'
    });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete a product (Admin only)
// @access  Private/Admin
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    await product.update({ isActive: false });
    res.json({ success: true, message: 'Product deleted successfully' });

  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting product'
    });
  }
});

// @route   POST /api/products/:id/review
// @desc    Add a product review
// @access  Private
// Reviews are not modeled in Sequelize Product; mark as not implemented
router.post('/:id/review', authenticateToken, [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().trim().isLength({ max: 500 }).withMessage('Comment cannot exceed 500 characters')
], async (/** @type {any} */ req, /** @type {any} */ res) => {
  return res.status(501).json({ success: false, message: 'Product reviews not implemented' });
});

// @route   GET /api/products/search/suggestions
// @desc    Get search suggestions for products
// @access  Public
router.get('/search/suggestions', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) {
      return res.json({ success: true, data: { suggestions: [] } });
    }

    // Get products that match the search query
    const suggestions = await Product.findAll({
      where: {
        isActive: true,
        [Op.or]: [
          { name: { [Op.iLike]: `%${q}%` } },
          { description: { [Op.iLike]: `%${q}%` } },
          { category: { [Op.iLike]: `%${q}%` } }
        ]
      },
      attributes: ['id', 'name', 'category', 'price', 'images'],
      limit: 8,
      order: [['name', 'ASC']]
    });

    // Also get categories that match
    const categories = await Product.findAll({
      where: { isActive: true },
      attributes: [[sequelize.fn('DISTINCT', sequelize.col('category')), 'category']],
      where: sequelize.where(
        sequelize.fn('LOWER', sequelize.col('category')),
        { [Op.like]: `%${q.toLowerCase()}%` }
      ),
      limit: 5
    });

    res.json({
      success: true,
      data: {
        suggestions,
        categories: categories.map(c => c.category)
      }
    });

  } catch (error) {
    console.error('Search suggestions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while getting search suggestions'
    });
  }
});

// @route   GET /api/products/search/fuzzy
// @desc    Fuzzy search for products
// @access  Public
router.get('/search/fuzzy', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) {
      return res.json({ success: true, data: { products: [] } });
    }

    // Simple fuzzy search using LIKE with wildcards
    const products = await Product.findAll({
      where: {
        isActive: true,
        [Op.or]: [
          { name: { [Op.iLike]: `%${q}%` } },
          { description: { [Op.iLike]: `%${q}%` } },
          { category: { [Op.iLike]: `%${q}%` } },
          { subcategory: { [Op.iLike]: `%${q}%` } }
        ]
      },
      limit: 20,
      order: [
        // Prioritize exact matches in name
        [sequelize.literal(`CASE WHEN name ILIKE '%${q}%' THEN 1 ELSE 2 END`), 'ASC'],
        ['name', 'ASC']
      ]
    });

    res.json({
      success: true,
      data: { products }
    });

  } catch (error) {
    console.error('Fuzzy search error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while performing fuzzy search'
    });
  }
});

// @route   GET /api/products/stats
// @desc    Get product statistics (Admin only)
// @access  Private/Admin
router.get('/stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const stats = await Product.findAll({
      attributes: [
        [sequelize.fn('COUNT', sequelize.col('id')), 'totalProducts'],
        [sequelize.fn('SUM',
          sequelize.literal(`CASE WHEN "bestSeller" = true THEN 1 ELSE 0 END`)
        ), 'totalBestSellers'],
        [sequelize.fn('SUM',
          sequelize.literal(`CASE WHEN "seasonal" = true THEN 1 ELSE 0 END`)
        ), 'totalSeasonal'],
        [sequelize.fn('AVG',
          sequelize.literal(`CAST("stock"->>'quantity' AS INTEGER)`)
        ), 'avgStock'],
        [sequelize.fn('COUNT',
          sequelize.literal(`CASE WHEN CAST("stock"->>'quantity' AS INTEGER) < CAST("stock"->>'threshold' AS INTEGER) THEN 1 END`)
        ), 'lowStockProducts']
      ],
      where: { isActive: true },
      raw: true
    });

    res.json({
      success: true,
      data: stats[0]
    });

  } catch (error) {
    console.error('Product stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching product statistics'
    });
  }
});

// @route   PATCH /api/products/:id/toggle-status
// @desc    Toggle product active status (Admin only)
// @access  Private/Admin
router.patch('/:id/toggle-status', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await product.update({ isActive: !product.isActive });

    res.json({
      success: true,
      message: `Product ${product.isActive ? 'activated' : 'deactivated'} successfully`,
      data: { product }
    });

  } catch (error) {
    console.error('Toggle product status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while toggling product status'
    });
  }
});

// @route   PATCH /api/products/:id/toggle-featured
// @desc    Toggle product featured status (Admin only)
// @access  Private/Admin
router.patch('/:id/toggle-featured', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await product.update({ isFeatured: !product.isFeatured });

    res.json({
      success: true,
      message: `Product ${product.isFeatured ? 'marked as featured' : 'removed from featured'} successfully`,
      data: { product }
    });

  } catch (error) {
    console.error('Toggle product featured error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while toggling product featured status'
    });
  }
});

// Export the router
module.exports = router;
