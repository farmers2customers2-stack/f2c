const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * @typedef {import('./Wishlist.d').WishlistInstance} WishlistInstance
 * @typedef {import('./Wishlist.d').WishlistModel} WishlistModel
 */

/** @type {WishlistModel} */
const Wishlist = sequelize.define('Wishlist', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  items: {
    type: DataTypes.JSONB,
    defaultValue: [],
    validate: {
      /** @param {any} value */
      isValidItems(value) {
        if (!Array.isArray(value)) {
          throw new Error('Items must be an array');
        }
        value.forEach(item => {
          if (!item.productId) {
            throw new Error('Each item must have productId');
          }
        });
      }
    }
  },
  totalItems: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  lastUpdated: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: true,
  hooks: {
    /** @param {WishlistInstance} wishlist */
    beforeSave: (wishlist) => {
      // Calculate totals
      wishlist.totalItems = wishlist.items.length;
      wishlist.lastUpdated = new Date();
    }
  }
});

// Method to add item to wishlist
/**
 * @param {string} productId
 * @returns {Promise<WishlistInstance>}
 * @this {WishlistInstance}
 */
// @ts-ignore - Dynamic prototype method assignment
Wishlist.prototype.addItem = async function(productId) {
  const items = [...this.items];
  const existingItemIndex = items.findIndex(item => item.productId === productId);

  if (existingItemIndex >= 0) {
    // Item already exists, don't add duplicate
    return this;
  }

  // Add new item
  items.push({
    productId,
    addedAt: new Date()
  });

  this.items = items;
  return await this.save();
};

// Method to remove item from wishlist
/**
 * @param {string} productId
 * @returns {Promise<WishlistInstance>}
 * @this {WishlistInstance}
 */
// @ts-ignore - Dynamic prototype method assignment
Wishlist.prototype.removeItem = async function(productId) {
  this.items = this.items.filter(item => item.productId !== productId);
  return await this.save();
};

// Method to clear wishlist
/**
 * @returns {Promise<WishlistInstance>}
 * @this {WishlistInstance}
 */
// @ts-ignore - Dynamic prototype method assignment
Wishlist.prototype.clearWishlist = async function() {
  this.items = [];
  return await this.save();
};

// Export the model (TypeScript will infer the correct type)
// The @ts-ignore comments above handle the dynamic method assignments
module.exports = Wishlist;
