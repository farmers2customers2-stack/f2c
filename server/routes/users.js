const express = require('express');
const { body, validationResult } = require('express-validator');
const { Op } = require('sequelize');
/** @type {any} */
const User = require('../models/User');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// These profile endpoints are handled under /api/auth (see profile.js)

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
// Deprecated: profile update is handled at /api/auth/me

// @route   POST /api/users/wishlist/add
// @desc    Add product to wishlist
// @access  Private
// Note: Wishlist functionality is available at /api/wishlist endpoints
router.post('/wishlist/add', authenticateToken, async (req, res) => {
  return res.status(301).json({ 
    success: false, 
    message: 'Wishlist endpoints moved to /api/wishlist',
    redirect: '/api/wishlist/add'
  });
});

// @route   DELETE /api/users/wishlist/remove/:productId
// @desc    Remove product from wishlist
// @access  Private
router.delete('/wishlist/remove/:productId', authenticateToken, async (req, res) => {
  return res.status(301).json({ 
    success: false, 
    message: 'Wishlist endpoints moved to /api/wishlist',
    redirect: `/api/wishlist/remove/${req.params.productId}`
  });
});

// @route   GET /api/users/wishlist
// @desc    Get user's wishlist
// @access  Private
router.get('/wishlist', authenticateToken, async (req, res) => {
  return res.status(301).json({ 
    success: false, 
    message: 'Wishlist endpoints moved to /api/wishlist',
    redirect: '/api/wishlist'
  });
});

// @route   PUT /api/users/preferences
// @desc    Update user preferences
// @access  Private
router.put('/preferences', authenticateToken, [
  body('organic').optional().isBoolean(),
  body('localFarms').optional().isBoolean(),
  body('notifications').optional().isBoolean()
], async (/** @type {any} */ req, /** @type {any} */ res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }

    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.preferences = { ...user.preferences, ...req.body };
    await user.save();

    return res.json({ success: true, message: 'Preferences updated successfully', data: { preferences: user.preferences } });
  } catch (error) {
    console.error('Update preferences error:', error);
    return res.status(500).json({ success: false, message: 'Server error while updating preferences' });
  }
});

// Admin routes

// @route   GET /api/users/admin/all
// @desc    Get all users (Admin only)
// @access  Private/Admin
router.get('/admin/all', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', role } = req.query;

    /** @type {any} */
    const where = {};
    if (role) where.role = role;
    if (search) {
      /** @type {any} */
      const orConditions = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { phone: { [Op.iLike]: `%${search}%` } }
      ];
      where[Op.or] = orConditions;
    }

    const offset = (parseInt(String(page)) - 1) * parseInt(String(limit));

    const { count: totalUsers, rows: users } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']],
      offset,
      limit: parseInt(String(limit))
    });

    const totalPages = Math.ceil(totalUsers / parseInt(String(limit)));

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage: parseInt(String(page)),
          totalPages,
          totalUsers,
          hasNextPage: parseInt(String(page)) < totalPages,
          hasPrevPage: parseInt(String(page)) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching users' });
  }
});

// @route   PUT /api/users/admin/:id/role
// @desc    Update user role (Admin only)
// @access  Private/Admin
router.put('/admin/:id/role', authenticateToken, requireAdmin, [
  body('role').isIn(['customer', 'admin', 'delivery']).withMessage('Invalid role')
], async (/** @type {any} */ req, /** @type {any} */ res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }

    const { role } = req.body;
    const { id } = req.params;
    const currentUserId = req.user?.id;

    if (!currentUserId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    if (id === currentUserId) {
      return res.status(400).json({ success: false, message: 'Cannot change your own role' });
    }

    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.role = role;
    await user.save();

    const safeUser = await User.findByPk(id, { attributes: { exclude: ['password'] } });
    res.json({ success: true, message: 'User role updated successfully', data: { user: safeUser } });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ success: false, message: 'Server error while updating user role' });
  }
});

// @route   GET /api/users/admin/stats
// @desc    Get user statistics (Admin only)
// @access  Private/Admin
router.get('/admin/stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [totalUsers, totalCustomers, totalAdmins, totalDelivery, recentUsers] = await Promise.all([
      User.count(),
      User.count({ where: { role: 'customer' } }),
      User.count({ where: { role: 'admin' } }),
      User.count({ where: { role: 'delivery' } }),
      User.findAll({ attributes: ['id', 'name', 'email', 'role', 'createdAt'], order: [['createdAt', 'DESC']], limit: 5 })
    ]);

    res.json({
      success: true,
      data: { totalUsers, totalCustomers, totalAdmins, totalDelivery, recentUsers }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching user statistics' });
  }
});

module.exports = router;
