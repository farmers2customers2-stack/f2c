const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * @typedef {import('./Content.d').ContentInstance} ContentInstance
 * @typedef {import('./Content.d').ContentModel} ContentModel
 */

const Content = sequelize.define('Content', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  slug: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: { msg: 'Slug is required' },
      len: { args: [1, 100], msg: 'Slug must be between 1 and 100 characters' },
      is: { args: /^[a-z0-9-]+$/, msg: 'Slug can only contain lowercase letters, numbers, and hyphens' }
    }
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Title is required' },
      len: { args: [1, 200], msg: 'Title must be between 1 and 200 characters' }
    }
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Content is required' }
    }
  },
  metaTitle: {
    type: DataTypes.STRING(60),
    allowNull: true,
    validate: {
      len: { args: [0, 60], msg: 'Meta title cannot exceed 60 characters' }
    }
  },
  metaDescription: {
    type: DataTypes.STRING(160),
    allowNull: true,
    validate: {
      len: { args: [0, 160], msg: 'Meta description cannot exceed 160 characters' }
    }
  },
  isPublished: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  publishedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  viewCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: { args: [0], msg: 'View count cannot be negative' }
    }
  }
}, {
  timestamps: true,
  hooks: {
    /** @param {ContentInstance} content */
    beforeCreate: (content) => {
      if (content.getDataValue('isPublished') && !content.getDataValue('publishedAt')) {
        content.setDataValue('publishedAt', new Date());
      }
    },
    /** @param {ContentInstance} content */
    beforeUpdate: (content) => {
      if (content.changed('isPublished') && content.getDataValue('isPublished') && !content.getDataValue('publishedAt')) {
        content.setDataValue('publishedAt', new Date());
      }
    }
  }
});

// Add instance methods using Object.defineProperty for better TypeScript support
Object.defineProperties(Content.prototype, {
  /**
   * Increment the view count of the content
   * @returns {Promise<ContentInstance>}
   */
  incrementViews: {
    value: async function() {
      this.viewCount = (this.viewCount || 0) + 1;
      return this.save();
    },
    configurable: true,
    enumerable: false,
    writable: true
  },
  
  /**
   * Get an excerpt of the content
   * @param {number} [length=150] - Maximum length of the excerpt
   * @returns {string}
   */
  getExcerpt: {
    value: function(length = 150) {
      const content = this.getDataValue('content') || '';
      const plainText = content.replace(/<[^>]*>/g, ''); // Remove HTML tags
      return plainText.length > length ? 
        plainText.substring(0, length) + '...' : 
        plainText;
    },
    configurable: true,
    enumerable: false,
    writable: true
  }
});

// Add static method
Object.defineProperty(Content, 'getPublished', {
  /**
   * Get all published content
   * @returns {Promise<ContentInstance[]>}
   */
  value: async function() {
    return this.findAll({
      where: { isPublished: true },
      order: [['publishedAt', 'DESC']]
    });
  },
  configurable: true,
  enumerable: false,
  writable: true
});

module.exports = /** @type {ContentModel} */ (Content);
