const { DataTypes, Model, Sequelize } = require('sequelize');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
// Import sequelize instance with proper typing
const dbModule = require('../config/database');
/** @type {Sequelize} */
const sequelize = dbModule.sequelize;

/**
 * @typedef {import('./User.d').UserInstance} UserInstance
 * @typedef {import('./User.d').UserModel} UserModel
 */

/**
 * User Model for FreshMart E-commerce Application
 *
 * @class User
 * @extends {Model}
 */
const User = sequelize.define('User', {
  // Primary Identifier
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    comment: 'Unique identifier for the user'
  },

  // Personal Information
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Name is required' },
      len: { args: [1, 100], msg: 'Name cannot exceed 100 characters' },
      is: {
        args: /^[a-zA-Z\s]+$/,
        msg: 'Name can only contain letters and spaces'
      }
    },
    field: 'name'
  },


  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      isEmail: { msg: 'Please enter a valid email address' },
      notEmpty: { msg: 'Email address is required' },
      len: { args: [5, 255], msg: 'Email must be between 5 and 255 characters' }
    },
    set(/** @type {string} */ value) {
      /** @type {any} */ (this).setDataValue('email', value.toLowerCase().trim());
    }
  },

  phone: {
    type: DataTypes.STRING(15),
    allowNull: true,
    unique: {
      name: 'unique_phone',
      msg: 'Phone number is already registered'
    },
    validate: {
      isValidPhone(value) {
        if (value) {
          // Indian phone number validation: 10 digits starting with 6-9
          const phoneRegex = /^[6-9]\d{9}$/;
          if (!phoneRegex.test(value.replace(/\D/g, ''))) {
            throw new Error('Please enter a valid 10-digit Indian phone number');
          }
        }
      }
    },
    set(/** @type {string} */ value) {
      if (value) {
        // Normalize phone number - remove all non-digits
        const normalized = value.replace(/\D/g, '');
        /** @type {any} */ (this).setDataValue('phone', normalized);
      }
    }
  },

  // Security
  password: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Password is required' },
      len: { args: [8, 255], msg: 'Password must be at least 8 characters long' },
      isStrongPassword(value) {
        if (value) {
          // At least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
          const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
          if (!strongPasswordRegex.test(value)) {
            throw new Error('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character');
          }
        }
      }
    }
  },

  // Account Status
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Whether the user account is active'
  },

  isVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Whether the user email is verified'
  },

  lastLoginAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Timestamp of last user login'
  },

  // Profile Information
  profilePhoto: {
    type: DataTypes.STRING,
    field: 'profile_photo',
    allowNull: true,
    validate: {
      isUrl: { msg: 'Profile photo must be a valid URL' }
    },
    comment: 'URL to user profile photo'
  },

  // E-commerce Specific Fields
  role: {
    type: DataTypes.ENUM('customer', 'admin', 'delivery', 'manager'),
    defaultValue: 'customer',
    comment: 'User role in the system'
  },

  loyaltyPoints: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
    comment: 'User loyalty points for rewards program'
  },

  totalSpent: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    defaultValue: 0.00,
    comment: 'Total amount spent by user'
  },

  orderCount: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
    comment: 'Total number of orders placed'
  },

  defaultAddress: {
    type: DataTypes.JSON,
    field: 'address',
    allowNull: true,
    comment: 'Default delivery address for user'
  },

  preferences: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'User preferences'
  },

  // Metadata
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
  },

  updatedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
  },

  // Soft delete
  deletedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Timestamp for soft deletes'
  }
}, {
  tableName: 'Users',
  timestamps: true,
  paranoid: true, // Enable soft deletes
  comment: 'User accounts for FreshMart e-commerce platform'
});

// Add this after the model definition but before module.exports
User.prototype.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = User;