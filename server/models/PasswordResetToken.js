const { DataTypes, Model, Sequelize } = require('sequelize');
// Import sequelize instance with proper typing
const dbModule = require('../config/database');
/** @type {Sequelize} */
const sequelize = dbModule.sequelize;
const crypto = require('crypto');

// Import the User model
const User = require('./User');

// Define the PasswordResetToken model
const PasswordResetToken = sequelize.define('PasswordResetToken', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  token: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: false
  }
}, {
  timestamps: true,
  indexes: [
    {
      fields: ['token']
    },
    {
      fields: ['userId']
    },
    {
      fields: ['expiresAt']
    }
  ]
});

/**
 * Generate a secure reset token
 * @returns {string} The generated token
 */
// @ts-ignore - Static method defined in .d.ts file
PasswordResetToken.generateToken = function() {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Create a reset token for a user
 * @param {string} userId - The user ID
 * @returns {Promise<any>} The created token instance
 */
// @ts-ignore - Static method defined in .d.ts file
PasswordResetToken.createForUser = async function(userId) {
  // Delete any existing tokens for this user
  await this.destroy({ where: { userId } });

  // Create new token that expires in 1 hour
  const token = /** @type {any} */ (this).generateToken();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  return this.create({
    userId,
    token,
    expiresAt
  });
};

/**
 * Verify a reset token
 * @param {string} token - The reset token
 * @returns {Promise<{success: boolean, user?: any, message?: string}>}
 */
// @ts-ignore - Static method defined in .d.ts file
PasswordResetToken.verifyToken = async function(token) {
  const resetToken = await this.findOne({
    where: {
      token,
      expiresAt: { [require('sequelize').Op.gt]: new Date() }
    },
    include: [{
      model: /** @type {any} */ (User),
      as: 'user'
    }]
  });

  if (!resetToken) {
    return { success: false, message: 'Invalid or expired reset token' };
  }

  return { success: true, user: /** @type {any} */ (resetToken).user };
};

/**
 * Use a reset token to update password
 * @param {string} token - The reset token
 * @param {string} newPassword - The new password
 * @returns {Promise<{success: boolean, message?: string}>}
 */
// @ts-ignore - Static method defined in .d.ts file
PasswordResetToken.resetPassword = async function(token, newPassword) {
  const result = await /** @type {any} */ (this).verifyToken(token);

  if (!result.success) {
    return { success: false, message: result.message };
  }

  // Update user's password
  /** @type {any} */ // Type assertion for user model
  await result.user.update({ password: newPassword });

  // Delete the used token
  await this.destroy({ where: { token } });

  return { success: true };
};

module.exports = PasswordResetToken;
