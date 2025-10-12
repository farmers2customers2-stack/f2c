'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add missing columns that are in the model but not in the database
    await queryInterface.addColumn('Users', 'profile_photo', {
      type: Sequelize.STRING,
      allowNull: true,
      comment: 'URL to user profile photo'
    });

    await queryInterface.addColumn('Users', 'loyalty_points', {
      type: Sequelize.INTEGER,
      defaultValue: 0,
      allowNull: false,
      comment: 'User loyalty points for rewards program'
    });

    await queryInterface.addColumn('Users', 'total_spent', {
      type: Sequelize.DECIMAL(10, 2),
      defaultValue: 0.00,
      allowNull: false,
      comment: 'Total amount spent by user'
    });

    await queryInterface.addColumn('Users', 'order_count', {
      type: Sequelize.INTEGER,
      defaultValue: 0,
      allowNull: false,
      comment: 'Total number of orders placed'
    });

    // Rename address to default_address to match the model
    await queryInterface.renameColumn('Users', 'address', 'default_address');

    // Add preferences column that exists in DB but not in model
    await queryInterface.addColumn('Users', 'preferences', {
      type: Sequelize.JSONB,
      allowNull: true,
      comment: 'User preferences'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Revert the changes if needed
    await queryInterface.removeColumn('Users', 'profile_photo');
    await queryInterface.removeColumn('Users', 'loyalty_points');
    await queryInterface.removeColumn('Users', 'total_spent');
    await queryInterface.removeColumn('Users', 'order_count');
    await queryInterface.renameColumn('Users', 'default_address', 'address');
    await queryInterface.removeColumn('Users', 'preferences');
  }
};
