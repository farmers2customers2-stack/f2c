'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // SQLite doesn't support changing column types, so we'll use a transaction
    const transaction = await queryInterface.sequelize.transaction();
    
    try {
      // 1. Rename the existing Products table to Products_old
      await queryInterface.renameTable('Products', 'Products_old');
      
      // 2. Create a new Products table with the correct schema
      await queryInterface.createTable('Products', {
        id: {
          type: Sequelize.UUID,
          defaultValue: Sequelize.UUIDV4,
          primaryKey: true
        },
        name: {
          type: Sequelize.STRING(100),
          allowNull: false
        },
        description: {
          type: Sequelize.STRING(500),
          allowNull: false
        },
        category: {
          type: Sequelize.ENUM('vegetables', 'fruits', 'dairy', 'herbs', 'organic'),
          allowNull: false
        },
        subcategory: {
          type: Sequelize.STRING,
          allowNull: false
        },
        price: {
          type: Sequelize.DECIMAL(10, 2),
          allowNull: false
        },
        stock: {
          type: Sequelize.JSON,
          allowNull: false,
          defaultValue: JSON.stringify({ quantity: 10, unit: 'kg' })
        },
        // Add other necessary columns here
        images: {
          type: Sequelize.JSON,
          allowNull: true
        },
        ratings: {
          type: Sequelize.JSON,
          allowNull: true
        },
        isActive: {
          type: Sequelize.BOOLEAN,
          defaultValue: true
        },
        createdAt: {
          allowNull: false,
          type: Sequelize.DATE,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
        },
        updatedAt: {
          allowNull: false,
          type: Sequelize.DATE,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
        }
      });
      
      // 3. Copy data from the old table to the new one
      await queryInterface.sequelize.query(
        `INSERT INTO "Products" (
          "id", "name", "description", "category", "subcategory", 
          "price", "stock", "images", "ratings", "isActive", 
          "createdAt", "updatedAt"
        ) 
        SELECT 
          "id", "name", "description", "category", "subcategory", 
          "price", '{"quantity": 10, "unit": "kg"}', "images", "ratings", "isActive", 
          "createdAt", "updatedAt"
        FROM "Products_old"`,
        { transaction }
      );
      
      // 4. Drop the old table
      await queryInterface.dropTable('Products_old', { transaction });
      
      // Commit the transaction
      await transaction.commit();
      
    } catch (error) {
      // If there's an error, rollback the transaction
      await transaction.rollback();
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    // This is a simplified rollback - in a real scenario, you might want to back up data first
    const transaction = await queryInterface.sequelize.transaction();
    
    try {
      await queryInterface.renameTable('Products', 'Products_new');
      await queryInterface.renameTable('Products_old', 'Products');
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
};
