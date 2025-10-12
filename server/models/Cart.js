const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * @typedef {import('./Cart').CartInstance} CartInstance
 * @typedef {import('sequelize').ModelStatic<CartInstance>} CartModel
 * @typedef {import('./Cart.d').CartItem} CartItem
 */

const Cart = sequelize.define('Cart', {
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
    type: DataTypes.JSON,
    defaultValue: [],
    validate: {
      /** @param {CartItem[]} value */
      isValidItems(value) {
        if (!Array.isArray(value)) {
          throw new Error('Items must be an array');
        }
        value.forEach(item => {
          if (!item.productId || !item.quantity || !item.price) {
            throw new Error('Each item must have productId, quantity, and price');
          }
          if (item.quantity < 1) {
            throw new Error('Quantity must be at least 1');
          }
        });
      }
    }
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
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
    /** @param {CartInstance} cart */
  beforeSave: (cart) => {
      // Calculate totals
      cart.totalItems = cart.items.reduce((total, item) => total + item.quantity, 0);
      cart.totalAmount = cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
      cart.lastUpdated = new Date();
    }
  }
});

// Method to add item to cart
/**
 * Add item to cart
 * @param {string} productId - The ID of the product to add
 * @param {number} quantity - The quantity to add
 * @param {number} price - The price of the product
 * @returns {Promise<CartInstance>}
 * @this {CartInstance}
 */
Cart.prototype.addItem = async function(productId, quantity, price) {
  const items = [...this.items];
  const existingItemIndex = items.findIndex(item => item.productId === productId);

  if (existingItemIndex >= 0) {
    // Update existing item
    items[existingItemIndex].quantity += quantity;
    items[existingItemIndex].addedAt = new Date();
  } else {
    // Add new item
    items.push({
      productId,
      quantity,
      price,
      addedAt: new Date()
    });
  }

  this.items = items;
  return await this.save();
};

// Method to remove item from cart
/**
 * Remove item from cart
 * @param {string} productId - The ID of the product to remove
 * @returns {Promise<CartInstance>}
 * @this {CartInstance}
 */
Cart.prototype.removeItem = async function(productId) {
  this.items = this.items.filter(item => item.productId !== productId);
  return await this.save();
};

// Method to update item quantity
/**
 * Update item quantity in cart
 * @param {string} productId - The ID of the product to update
 * @param {number} quantity - The new quantity
 * @returns {Promise<CartInstance>}
 * @this {CartInstance}
 */
Cart.prototype.updateItemQuantity = async function(productId, quantity) {
  const items = [...this.items];
  const itemIndex = items.findIndex(item => item.productId === productId);

  if (itemIndex >= 0) {
    if (quantity <= 0) {
      items.splice(itemIndex, 1);
    } else {
      items[itemIndex].quantity = quantity;
      items[itemIndex].addedAt = new Date();
    }
  }

  this.items = items;
  return await this.save();
};

// Method to clear cart
/**
 * Clear all items from cart
 * @returns {Promise<CartInstance>}
 * @this {CartInstance}
 */
Cart.prototype.clearCart = async function() {
  this.items = [];
  return await this.save();
};

module.exports = /** @type {CartModel} */ (Cart);
