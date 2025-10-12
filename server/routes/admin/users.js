const express = require('express');
const { body, validationResult } = require('express-validator');
const { User } = require('../../models');
const { authenticateToken, requireAdmin } = require('../../middleware/auth');
const { Op } = require('sequelize');

/**
 * @typedef {import('express').Request} ExpressRequest
 * @typedef {import('express').Response} ExpressResponse
 */

const router = express.Router();

// @route   GET /api/admin/users
// @desc    Get all users with pagination
// @access  Admin only
router.get('/', authenticateToken, requireAdmin, async (
  /** @type {ExpressRequest} */ req,
  /** @type {ExpressResponse} */ res
) => {
  try {
    const page = parseInt(String(req.query.page || '1'));
    const limit = parseInt(String(req.query.limit || '10'));
    const offset = (page - 1) * limit;
    const search = String(req.query.search || '');
    const role = String(req.query.role || '');

    /** @type {any} */
    const whereClause = {};
    
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    if (role && ['admin', 'customer', 'delivery'].includes(role)) {
      whereClause.role = role;
    }

    const { count, rows: users } = await User.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      attributes: { exclude: ['password'] }
    });

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(count / limit),
          totalUsers: count,
          hasNext: page < Math.ceil(count / limit),
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users'
    });
  }
});

// @route   PUT /api/admin/users/:userId/promote
// @desc    Promote user to admin
// @access  Admin only
router.put('/:userId/promote', authenticateToken, requireAdmin, [
  body('confirmPromotion')
    .isBoolean()
    .withMessage('Confirmation is required')
    .custom((value) => {
      if (value !== true) {
        throw new Error('Promotion must be confirmed');
      }
      return true;
    })
], async (
  /** @type {ExpressRequest} */ req,
  /** @type {ExpressResponse} */ res
) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { userId } = req.params;

    // Find the user to promote
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user is already an admin
    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'User is already an admin'
      });
    }

    // Promote user to admin
    await user.update({
      role: 'admin',
      isVerified: true // Ensure promoted admins are verified
    });

    res.json({
      success: true,
      message: `User ${user.name} has been promoted to admin successfully`,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified
        }
      }
    });
  } catch (error) {
    console.error('Promote user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while promoting user'
    });
  }
});

// @route   PUT /api/admin/users/:userId/demote
// @desc    Demote admin to customer
// @access  Admin only
router.put('/:userId/demote', authenticateToken, requireAdmin, [
  body('confirmDemotion')
    .isBoolean()
    .withMessage('Confirmation is required')
    .custom((value) => {
      if (value !== true) {
        throw new Error('Demotion must be confirmed');
      }
      return true;
    })
], async (
  /** @type {ExpressRequest} */ req,
  /** @type {ExpressResponse} */ res
) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { userId } = req.params;

    // Prevent self-demotion
    if (req.user && req.user.id === userId) {
      return res.status(400).json({
        success: false,
        message: 'You cannot demote yourself'
      });
    }

    // Find the user to demote
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user is not an admin
    if (user.role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'User is not an admin'
      });
    }

    // Demote admin to customer
    await user.update({
      role: 'customer'
    });

    res.json({
      success: true,
      message: `Admin ${user.name} has been demoted to customer successfully`,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified
        }
      }
    });
  } catch (error) {
    console.error('Demote user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while demoting user'
    });
  }
});

// @route   PUT /api/admin/users/:userId/role
// @desc    Change user role
// @access  Admin only
router.put('/:userId/role', authenticateToken, requireAdmin, [
  body('role')
    .isIn(['admin', 'customer', 'delivery'])
    .withMessage('Role must be admin, customer, or delivery'),
  body('confirmChange')
    .isBoolean()
    .withMessage('Confirmation is required')
    .custom((value) => {
      if (value !== true) {
        throw new Error('Role change must be confirmed');
      }
      return true;
    })
], async (
  /** @type {ExpressRequest} */ req,
  /** @type {ExpressResponse} */ res
) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { userId } = req.params;
    const { role } = req.body;

    // Prevent changing own role
    if (req.user && req.user.id === userId && role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own role'
      });
    }

    // Find the user
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if role is already the same
    if (user.role === role) {
      return res.status(400).json({
        success: false,
        message: `User already has the role: ${role}`
      });
    }

    // Update user role
    await user.update({
      role: role,
      // Verify admins automatically
      isVerified: role === 'admin' ? true : user.isVerified
    });

    res.json({
      success: true,
      message: `User ${user.name} role changed to ${role} successfully`,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified
        }
      }
    });
  } catch (error) {
    console.error('Change user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while changing user role'
    });
  }
});

module.exports = router;
