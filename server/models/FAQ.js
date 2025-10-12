const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');

/**
 * @typedef {import('./FAQ.d').FAQInstance} FAQInstance
 * @typedef {import('./FAQ.d').FAQModel} FAQModel
 */

// Define the model
const FAQ = sequelize.define('FAQ', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  question: {
    type: DataTypes.STRING(500),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Question is required' },
      len: { args: [1, 500], msg: 'Question must be between 1 and 500 characters' }
    }
  },
  answer: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Answer is required' }
    }
  },
  category: {
    type: DataTypes.STRING(100),
    allowNull: false,
    defaultValue: 'General',
    validate: {
      notEmpty: { msg: 'Category is required' },
      len: { args: [1, 100], msg: 'Category must be between 1 and 100 characters' }
    }
  },
  order: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: { args: [0], msg: 'Order must be a non-negative integer' }
    }
  },
  isPublished: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  viewCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: { args: [0], msg: 'View count cannot be negative' }
    }
  },
  helpfulCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: { args: [0], msg: 'Helpful count cannot be negative' }
    }
  },
  notHelpfulCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: { args: [0], msg: 'Not helpful count cannot be negative' }
    }
  }
}, {
  timestamps: true
});

// Instance methods
FAQ.prototype.incrementViews = async function() {
  const faq = this;
  faq.viewCount = (faq.viewCount || 0) + 1;
  return faq.save();
};

FAQ.prototype.markHelpful = async function() {
  const faq = this;
  faq.helpfulCount = (faq.helpfulCount || 0) + 1;
  return faq.save();
};

FAQ.prototype.markNotHelpful = async function() {
  const faq = this;
  faq.notHelpfulCount = (faq.notHelpfulCount || 0) + 1;
  return faq.save();
};

FAQ.prototype.getHelpfulnessRatio = function() {
  const faq = this;
  const helpful = faq.helpfulCount || 0;
  const notHelpful = faq.notHelpfulCount || 0;
  const total = helpful + notHelpful;
  return total > 0 ? (helpful / total) * 100 : 0;
};

// Static methods
FAQ.getByCategory = async function(category) {
  return this.findAll({
    where: {
      category,
      isPublished: true
    },
    order: [['order', 'ASC'], ['createdAt', 'ASC']]
  });
};

FAQ.getCategories = async function() {
  const results = await this.findAll({
    attributes: ['category'],
    where: { isPublished: true },
    group: ['category'],
    order: [['category', 'ASC']]
  });

  return results.map(r => r.category).filter(Boolean);
};

FAQ.search = async function(query) {
  return this.findAll({
    where: {
      isPublished: true,
      [Op.or]: [
        { question: { [Op.iLike]: `%${query}%` } },
        { answer: { [Op.iLike]: `%${query}%` } }
      ]
    },
    order: [
      ['helpfulCount', 'DESC'],
      ['viewCount', 'DESC']
    ]
  });
};

module.exports = FAQ;