const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const { Op } = require('sequelize');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { Combo, Product } = require('../models');

// Helper function for consistent responses
const formatResponse = (data) => data;
const formatError = (message, errors = null) => ({ 
  success: false, 
  message, 
  ...(errors && { errors }) 
});

// @route   GET /api/combos
// @desc    Get all active combos
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const offset = (page - 1) * limit;
    
    const whereClause = {
      isActive: true,
      ...(search && {
        [Op.or]: [
          { name: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } }
        ]
      })
    };

    const { count, rows: combos } = await Combo.findAndCountAll({
      where: whereClause,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json(formatResponse({
      success: true,
      data: combos,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
        limit: parseInt(limit)
      }
    }));
  } catch (err) {
    console.error('Error fetching combos:', err);
    res.status(500).json(formatError('Failed to fetch combos'));
  }
});

// @route   GET /api/combos/admin
// @desc    Get all combos (admin only)
// @access  Private/Admin
router.get('/admin', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search = '' } = req.query;
    const offset = (page - 1) * limit;
    
    const whereClause = {};
    
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    if (status === 'active') {
      whereClause.isActive = true;
    } else if (status === 'inactive') {
      whereClause.isActive = false;
    }

    const { count, rows: combos } = await Combo.findAndCountAll({
      where: whereClause,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json(formatResponse({
      success: true,
      data: combos,
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit),
        limit: parseInt(limit)
      }
    }));
  } catch (err) {
    console.error('Admin: Error fetching combos:', err);
    res.status(500).json(formatError('Failed to fetch combos'));
  }
});

// @route   GET /api/combos/:id
// @desc    Get combo by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json(formatError('Combo ID is required'));
    }

    const combo = await Combo.findByPk(id);

    if (!combo) {
      return res.status(404).json(formatError('Combo not found'));
    }

    res.json(formatResponse({
      success: true,
      data: combo
    }));
  } catch (err) {
    console.error('Error fetching combo:', err);
    res.status(500).json(formatError('Failed to fetch combo'));
  }
});

// @route   POST /api/combos
// @desc    Create a new combo (Admin only)
// @access  Private/Admin
router.post(
  '/',
  [
    authenticateToken,
    requireAdmin,
    [
      check('name', 'Name is required').trim().notEmpty(),
      check('description', 'Description is required').trim().notEmpty(),
      check('price', 'Price is required').isFloat({ min: 0 }),
      check('items', 'Items array is required').isArray({ min: 1 }),
      check('items.*.productId', 'Each item must have a valid productId').optional().isUUID(),
      check('items.*.name', 'Each item must have a name').optional().trim().notEmpty(),
      check('items.*.quantity', 'Each item must have quantity').optional().isFloat({ min: 0 }),
      check('items.*.unit', 'Each item must have unit').optional().trim().notEmpty(),
      check('items.*.price', 'Each item must have price').optional().isFloat({ min: 0 })
    ],
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json(formatError('Validation failed', errors.array()));
    }

    try {
      const {
        name,
        description,
        price,
        discountPrice,
        items,
        image,
        isActive = true
      } = req.body;

      // Validate discount price
      if (discountPrice && discountPrice >= price) {
        return res.status(400).json(formatError('Discount price must be less than regular price'));
      }

      // Validate items structure
      for (const item of items) {
        if (!item.name || !item.quantity || !item.unit || !item.price) {
          return res.status(400).json(formatError('Each item must have name, quantity, unit, and price'));
        }
      }

      const combo = await Combo.create({
        name,
        description,
        price: parseFloat(price),
        discountPrice: discountPrice ? parseFloat(discountPrice) : null,
        items,
        image: image || null,
        isActive: Boolean(isActive)
      });

      res.status(201).json(formatResponse({
        success: true,
        message: 'Combo created successfully',
        data: combo
      }));
    } catch (err) {
      console.error('Error creating combo:', err);
      
      // Handle duplicate entry error
      if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json(formatError('A combo with this name already exists'));
      }
      
      // Handle validation errors
      if (err.name === 'SequelizeValidationError') {
        return res.status(400).json(formatError('Validation failed', err.errors.map(e => ({
          field: e.path,
          message: e.message
        }))));
      }
      
      res.status(500).json(formatError('Failed to create combo'));
    }
  }
);

// @route   PUT /api/combos/:id
// @desc    Update a combo (Admin only)
// @access  Private/Admin
router.put(
  '/:id',
  [
    authenticateToken,
    requireAdmin,
    [
      check('name', 'Name cannot be empty').optional().trim().notEmpty(),
      check('price', 'Price must be a positive number').optional().isFloat({ min: 0 }),
      check('items', 'Items must be an array').optional().isArray({ min: 1 })
    ],
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json(formatError('Validation failed', errors.array()));
    }

    try {
      const { id } = req.params;
      const combo = await Combo.findByPk(id);
      
      if (!combo) {
        return res.status(404).json(formatError('Combo not found'));
      }

      const {
        name,
        description,
        price,
        discountPrice,
        items,
        image,
        isActive,
      } = req.body;

      // Validate discount price if provided
      if (discountPrice && price && discountPrice >= price) {
        return res.status(400).json(formatError('Discount price must be less than regular price'));
      }

      // Validate items structure if provided
      if (items) {
        for (const item of items) {
          if (!item.name || !item.quantity || !item.unit || !item.price) {
            return res.status(400).json(formatError('Each item must have name, quantity, unit, and price'));
          }
        }
      }

      // Update fields
      if (name !== undefined) combo.name = name;
      if (description !== undefined) combo.description = description;
      if (price !== undefined) combo.price = parseFloat(price);
      if (discountPrice !== undefined) combo.discountPrice = discountPrice ? parseFloat(discountPrice) : null;
      if (items !== undefined) combo.items = items;
      if (image !== undefined) combo.image = image;
      if (isActive !== undefined) combo.isActive = Boolean(isActive);

      await combo.save();

      res.json(formatResponse({
        success: true,
        message: 'Combo updated successfully',
        data: combo
      }));
    } catch (err) {
      console.error('Error updating combo:', err);
      
      // Handle duplicate entry error
      if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json(formatError('A combo with this name already exists'));
      }
      
      // Handle validation errors
      if (err.name === 'SequelizeValidationError') {
        return res.status(400).json(formatError('Validation failed', err.errors.map(e => ({
          field: e.path,
          message: e.message
        }))));
      }
      
      res.status(500).json(formatError('Failed to update combo'));
    }
  }
);

// @route   DELETE /api/combos/:id
// @desc    Delete a combo (Admin only)
// @access  Private/Admin
router.delete('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json(formatError('Combo ID is required'));
    }

    const combo = await Combo.findByPk(id);
    if (!combo) {
      return res.status(404).json(formatError('Combo not found'));
    }

    await combo.destroy();
    
    res.json(formatResponse({
      success: true,
      message: 'Combo deleted successfully'
    }));
  } catch (err) {
    console.error('Error deleting combo:', err);
    
    // Handle foreign key constraint errors
    if (err.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json(formatError('Cannot delete combo as it is being referenced by other records'));
    }
    
    res.status(500).json(formatError('Failed to delete combo'));
  }
});

// @route   PATCH /api/combos/:id/status
// @desc    Toggle combo status (Admin only)
// @access  Private/Admin
router.patch('/:id/status', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    
    if (typeof isActive !== 'boolean') {
      return res.status(400).json(formatError('Status must be a boolean value'));
    }

    const combo = await Combo.findByPk(id);
    if (!combo) {
      return res.status(404).json(formatError('Combo not found'));
    }

    combo.isActive = isActive;
    await combo.save();
    
    res.json(formatResponse({
      success: true,
      message: `Combo ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: { isActive }
    }));
  } catch (err) {
    console.error('Error updating combo status:', err);
    res.status(500).json(formatError('Failed to update combo status'));
  }
});

module.exports = router;
