const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const { Op } = require('sequelize');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { Offer, Product } = require('../models');
const { formatResponse, formatError } = require('../utils/helpers');

// @route   GET /api/offers
// @desc    Get all active offers
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const offset = (page - 1) * limit;
    const currentDate = new Date();
    
    const whereClause = {
      isActive: true,
      startDate: { [Op.lte]: currentDate },
      endDate: { [Op.gte]: currentDate }
    };

    // Add search filter if provided (SQLite compatible)
    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows: offers } = await Offer.findAndCountAll({
      where: whereClause,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json(formatResponse({
      success: true,
      data: offers,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
        limit: parseInt(limit)
      }
    }));
  } catch (err) {
    console.error('Error fetching offers:', err);
    res.status(500).json(formatError('Failed to fetch offers'));
  }
});

// @route   GET /api/offers/admin
// @desc    Get all offers (admin only)
// @access  Private/Admin
router.get('/admin', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search = '' } = req.query;
    const offset = (page - 1) * limit;
    
    const whereClause = {};
    
    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }
    
    if (status === 'active') {
      whereClause.isActive = true;
      whereClause.startDate = { [Op.lte]: new Date() };
      whereClause.endDate = { [Op.gte]: new Date() };
    } else if (status === 'upcoming') {
      whereClause.startDate = { [Op.gt]: new Date() };
    } else if (status === 'expired') {
      whereClause.endDate = { [Op.lt]: new Date() };
    } else if (status === 'inactive') {
      whereClause.isActive = false;
    }

    const { count, rows: offers } = await Offer.findAndCountAll({
      where: whereClause,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json(formatResponse({
      success: true,
      data: offers,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
        limit: parseInt(limit)
      }
    }));
  } catch (err) {
    console.error('Admin: Error fetching offers:', err);
    res.status(500).json(formatError('Failed to fetch offers'));
  }
});

// @route   GET /api/offers/:id
// @desc    Get offer by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json(formatError('Offer ID is required'));
    }

    const offer = await Offer.findByPk(id, {
      include: [
        {
          model: Product,
          as: 'freeProduct',
          attributes: ['id', 'name', 'price', 'images']
        }
      ]
    });

    if (!offer) {
      return res.status(404).json(formatError('Offer not found'));
    }

    res.json(formatResponse({
      success: true,
      data: offer
    }));
  } catch (err) {
    console.error('Error fetching offer:', err);
    res.status(500).json(formatError('Failed to fetch offer'));
  }
});

// @route   POST /api/offers
// @desc    Create a new offer (requireAdmin only)
// @access  Private/Admin
router.post(
  '/',
  [
    authenticateToken,
    requireAdmin,
    [
      check('title', 'Title is required').trim().notEmpty(),
      check('description', 'Description is required').trim().notEmpty(),
      check('minimumPurchase', 'Minimum purchase amount is required').isFloat({ min: 0 }),
      check('startDate', 'Valid start date is required').isISO8601(),
      check('endDate', 'Valid end date is required').isISO8601(),
      check('freeItemQuantity', 'Free item quantity must be at least 1').optional().isInt({ min: 1 })
    ],
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json(formatError('Validation failed', errors.array()));
    }

    try {
      const {
        title,
        description,
        minimumPurchase,
        freeItemId,
        freeItemName,
        freeItemQuantity = 1,
        startDate,
        endDate,
        image,
        isActive = true
      } = req.body;

      // Validate dates
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      if (start >= end) {
        return res.status(400).json(formatError('End date must be after start date'));
      }

      // If freeItemId is provided, verify the product exists
      let freeProduct = null;
      if (freeItemId) {
        freeProduct = await Product.findByPk(freeItemId);
        if (!freeProduct) {
          return res.status(400).json(formatError('Free item product not found'));
        }
      }

      const offer = await Offer.create({
        title,
        description,
        minimumPurchase: parseFloat(minimumPurchase),
        freeItemId: freeProduct?.id || null,
        freeItemName: freeProduct?.name || freeItemName || null,
        freeItemQuantity: parseInt(freeItemQuantity) || 1,
        startDate: start,
        endDate: end,
        image: image || null,
        isActive: Boolean(isActive)
      });

      // Fetch the created offer with associations
      const createdOffer = await Offer.findByPk(offer.id, {
        include: [
          {
            model: Product,
            as: 'freeProduct',
            attributes: ['id', 'name', 'price', 'images']
          }
        ]
      });

      res.status(201).json(formatResponse({
        success: true,
        message: 'Offer created successfully',
        data: createdOffer
      }));
    } catch (err) {
      console.error('Error creating offer:', err);
      
      // Handle duplicate entry error
      if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json(formatError('An offer with similar details already exists'));
      }
      
      // Handle validation errors
      if (err.name === 'SequelizeValidationError') {
        return res.status(400).json(formatError('Validation failed', err.errors.map(e => ({
          field: e.path,
          message: e.message
        }))));
      }
      
      res.status(500).json(formatError('Failed to create offer'));
    }
  }
);

// @route   PUT /api/offers/:id
// @desc    Update an offer (requireAdmin only)
// @access  Private/Admin
router.put(
  '/:id',
  [
    authenticateToken,
    requireAdmin,
    [
      check('title', 'Title cannot be empty').optional().trim().notEmpty(),
      check('minimumPurchase', 'Minimum purchase must be a positive number').optional().isFloat({ min: 0 }),
      check('startDate', 'Valid start date is required').optional().isISO8601(),
      check('endDate', 'Valid end date is required').optional().isISO8601(),
      check('freeItemQuantity', 'Free item quantity must be at least 1').optional().isInt({ min: 1 })
    ],
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json(formatError('Validation failed', errors.array()));
    }

    try {
      const { id } = req.params;
      const offer = await Offer.findByPk(id);
      
      if (!offer) {
        return res.status(404).json(formatError('Offer not found'));
      }

      const {
        title,
        description,
        minimumPurchase,
        freeItemId,
        freeItemName,
        freeItemQuantity,
        startDate,
        endDate,
        image,
        isActive,
      } = req.body;

      // Validate dates if provided
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        if (start >= end) {
          return res.status(400).json(formatError('End date must be after start date'));
        }
        
        offer.startDate = start;
        offer.endDate = end;
      } else if (startDate) {
        const start = new Date(startDate);
        if (start >= offer.endDate) {
          return res.status(400).json(formatError('Start date must be before the current end date'));
        }
        offer.startDate = start;
      } else if (endDate) {
        const end = new Date(endDate);
        if (end <= offer.startDate) {
          return res.status(400).json(formatError('End date must be after the current start date'));
        }
        offer.endDate = end;
      }

      // If freeItemId is provided and changed, verify the product exists
      if (freeItemId && freeItemId !== offer.freeItemId) {
        const product = await Product.findByPk(freeItemId);
        if (!product) {
          return res.status(400).json(formatError('Free item product not found'));
        }
        offer.freeItemId = freeItemId;
        offer.freeItemName = freeItemName || product.name;
      } else if (freeItemName && !freeItemId) {
        // If only freeItemName is provided, update it
        offer.freeItemName = freeItemName;
      }

      // Update other fields
      if (title !== undefined) offer.title = title;
      if (description !== undefined) offer.description = description;
      if (minimumPurchase !== undefined) offer.minimumPurchase = parseFloat(minimumPurchase);
      if (freeItemQuantity !== undefined) offer.freeItemQuantity = parseInt(freeItemQuantity) || 1;
      if (image !== undefined) offer.image = image;
      if (isActive !== undefined) offer.isActive = Boolean(isActive);

      await offer.save();
      
      // Fetch the updated offer with associations
      const updatedOffer = await Offer.findByPk(offer.id, {
        include: [
          {
            model: Product,
            as: 'freeProduct',
            attributes: ['id', 'name', 'price', 'images']
          }
        ]
      });

      res.json(formatResponse({
        success: true,
        message: 'Offer updated successfully',
        data: updatedOffer
      }));
    } catch (err) {
      console.error('Error updating offer:', err);
      
      // Handle duplicate entry error
      if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json(formatError('An offer with similar details already exists'));
      }
      
      // Handle validation errors
      if (err.name === 'SequelizeValidationError') {
        return res.status(400).json(formatError('Validation failed', err.errors.map(e => ({
          field: e.path,
          message: e.message
        }))));
      }
      
      res.status(500).json(formatError('Failed to update offer'));
    }
  }
);

// @route   DELETE /api/offers/:id
// @desc    Delete an offer (requireAdmin only)
// @access  Private/Admin
router.delete('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json(formatError('Offer ID is required'));
    }

    const offer = await Offer.findByPk(id);
    if (!offer) {
      return res.status(404).json(formatError('Offer not found'));
    }

    await offer.destroy();
    
    res.json(formatResponse({
      success: true,
      message: 'Offer deleted successfully'
    }));
  } catch (err) {
    console.error('Error deleting offer:', err);
    
    // Handle foreign key constraint errors
    if (err.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json(formatError('Cannot delete offer as it is being referenced by other records'));
    }
    
    res.status(500).json(formatError('Failed to delete offer'));
  }
});

// @route   PATCH /api/offers/:id/status
// @desc    Toggle offer status (requireAdmin only)
// @access  Private/Admin
router.patch('/:id/status', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    
    if (typeof isActive !== 'boolean') {
      return res.status(400).json(formatError('Status must be a boolean value'));
    }

    const offer = await Offer.findByPk(id);
    if (!offer) {
      return res.status(404).json(formatError('Offer not found'));
    }

    offer.isActive = isActive;
    await offer.save();
    
    res.json(formatResponse({
      success: true,
      message: `Offer ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: { isActive }
    }));
  } catch (err) {
    console.error('Error updating offer status:', err);
    res.status(500).json(formatError('Failed to update offer status'));
  }
});

module.exports = router;
