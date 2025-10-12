const { DataTypes, Sequelize } = require('sequelize');
// Import sequelize instance with proper typing
const dbModule = require('../config/database');
/** @type {Sequelize} */
const sequelize = dbModule.sequelize;

/**
 * @typedef {import('./Product.d').ProductInstance} ProductInstance
 * @typedef {import('./Product.d').ProductModel} ProductModel
 */

// Define the model (TypeScript will infer the correct type)
const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Product name is required' },
      len: { args: [1, 100], msg: 'Product name cannot exceed 100 characters' }
    }
  },
  description: {
    type: DataTypes.STRING(500),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Product description is required' },
      len: { args: [1, 500], msg: 'Description cannot exceed 500 characters' }
    }
  },
  category: {
    type: DataTypes.ENUM('vegetables', 'fruits', 'dairy', 'herbs', 'organic'),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Category is required' }
    }
  },
  subcategory: {
    type: DataTypes.STRING,
    allowNull: false
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: { args: [0], msg: 'Price cannot be negative' },
      notEmpty: { msg: 'Price is required' }
    }
  },
  unit: {
    type: DataTypes.ENUM('kg', 'gram', 'liter', 'ml', 'piece', 'dozen', 'bundle'),
    validate: {
      notEmpty: { msg: 'Unit is required' }
    }
  },
  images: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: [],
    validate: {
      isArrayOfImages(/** @type {any} */ value) {
        if (!Array.isArray(value) || value.length === 0) {
          throw new Error('At least one product image is required');
        }
        for (const img of value) {
          if (!img.url || typeof img.url !== 'string') {
            throw new Error('Each image must have a valid URL');
          }
        }
      }
    }
  },
  ratings: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: { average: 0, count: 0 },
    validate: {
      /** @param {any} value */
      isValidRatings(value) {
        if (!value || typeof value !== 'object' || typeof value.average !== 'number' || typeof value.count !== 'number') {
          throw new Error('Ratings must have average and count values');
        }
        if (value.average < 0 || value.average > 5 || value.count < 0) {
          throw new Error('Invalid ratings values');
        }
      }
    }
  },
  stock: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: { quantity: 0, threshold: 10 },
    validate: {
      hasValidStock(/** @type {any} */ value) {
        if (!value || typeof value !== 'object' || typeof value.quantity !== 'number' || typeof value.threshold !== 'number') {
          throw new Error('Stock must have quantity and threshold values');
        }
        if (value.quantity < 0 || value.threshold < 0) {
          throw new Error('Stock values cannot be negative');
        }
      }
    }
  },
  farm: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: { name: 'Local Farm', organic: false },
    validate: {
      hasValidFarm(/** @type {any} */ value) {
        if (!value || typeof value !== 'object' || !value.name || typeof value.name !== 'string') {
          throw new Error('Farm information must include farm name');
        }
      }
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  isFeatured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  bestSeller: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  seasonal: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  freshness: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {},
    validate: {
      hasValidFreshness(/** @type {any} */ value) {
        if (value && value.expiryDate && isNaN(Date.parse(value.expiryDate))) {
          throw new Error('Freshness expiry date must be a valid date');
        }
      }
    }
  },
  discount: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: { percentage: 0, validUntil: null }
  }
}, {
  timestamps: true,
  hooks: {
    beforeCreate: async (/** @type {any} */ product) => {
      // Auto-assign appropriate unit if not set
      if (!product.getDataValue('unit')) {
        const { getAppropriateUnit } = require('../utils/productUtils');
        const category = product.getDataValue('category');
        const name = product.getDataValue('name');
        product.setDataValue('unit', getAppropriateUnit(category, name));
      }
    },
    beforeUpdate: async (/** @type {any} */ product) => {
      // Auto-assign appropriate unit if category or name changed and unit not explicitly set
      if (product.changed('category') || product.changed('name')) {
        const { getAppropriateUnit } = require('../utils/productUtils');
        const category = product.getDataValue('category');
        const name = product.getDataValue('name');
        product.setDataValue('unit', getAppropriateUnit(category, name));
      }
    }
  }
});
/**
 * @this {ProductInstance}
 * @returns {number}
 */
// @ts-ignore - Dynamic prototype method assignment
Product.prototype.getDiscountedPrice = function() {
  /** @type {import('./Product.d').ProductDiscount} */
  const discount = this.getDataValue('discount') || { percentage: 0, validUntil: null };
  if (discount && discount.percentage > 0 && discount.validUntil && new Date(discount.validUntil) > new Date()) {
    return parseFloat(this.getDataValue('price')) * (1 - discount.percentage / 100);
  }
  return parseFloat(this.getDataValue('price'));
};

// Virtual for stock status
/**
 * @this {ProductInstance}
 * @returns {'out-of-stock' | 'low-stock' | 'in-stock'}
 */
// @ts-ignore - Dynamic prototype method assignment
Product.prototype.getStockStatus = function() {
  /** @type {import('./Product.d').ProductStock} */
  const stock = this.getDataValue('stock');
  if (stock.quantity === 0) return 'out-of-stock';
  if (stock.quantity <= stock.threshold) return 'low-stock';
  return 'in-stock';
};

// Virtual for freshness status
/**
 * @this {ProductInstance}
 * @returns {'fresh' | 'expired' | 'expires-soon' | 'moderate'}
 */
// @ts-ignore - Dynamic prototype method assignment
Product.prototype.getFreshnessStatus = function() {
  /** @type {import('./Product.d').ProductFreshness} */
  const freshness = this.getDataValue('freshness');
  if (!freshness.expiryDate) return 'fresh';

  const now = new Date();
  const expiry = new Date(freshness.expiryDate);
  const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (daysUntilExpiry <= 0) return 'expired';
  if (daysUntilExpiry <= 2) return 'expires-soon';
  if (daysUntilExpiry <= 5) return 'moderate';
  return 'fresh';
};

// Override toJSON to include virtual fields
/**
 * @this {ProductInstance}
 * @returns {object}
 */
// @ts-ignore - Dynamic prototype method assignment
Product.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  values.discountedPrice = this.getDiscountedPrice();
  values.stockStatus = this.getStockStatus();
  values.freshnessStatus = this.getFreshnessStatus();
  return values;
};

// Class method to find products by category
/**
 * @param {string} categoryId - The ID of the category to search for
 * @returns {Promise<ProductInstance[]>}
 */
// @ts-ignore - Dynamic method assignment for Sequelize model
Product.findByCategory = async function(categoryId) {
  // @ts-ignore - TypeScript doesn't infer ProductInstance[] return type
  return await this.findAll({
    where: { categoryId, isActive: true },
  });
};

// Class method to search products
/**
 * @param {string} query - The search query
 * @returns {Promise<ProductInstance[]>}
 */
// @ts-ignore - Dynamic method assignment for Sequelize model
Product.search = async function(query) {
  const { Op } = require('sequelize');
  // @ts-ignore - TypeScript doesn't infer ProductInstance[] return type
  return await this.findAll({
    where: {
      isActive: true,
      [Op.or]: [
        { name: { [Op.iLike]: `%${query}%` } },
        { description: { [Op.iLike]: `%${query}%` } },
        { category: { [Op.iLike]: `%${query}%` } },
        { subcategory: { [Op.iLike]: `%${query}%` } }
      ]
    },
  });
};

// Export the model (TypeScript will infer the correct type)
// The @ts-ignore comments above handle the dynamic method assignments
module.exports = Product;
