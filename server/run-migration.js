const { sequelize } = require('./config/database');
const { DataTypes } = require('sequelize');
const path = require('path');
const fs = require('fs');

async function runMigration() {
  try {
    // Test the database connection
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');

    // Get the current table structure
    const queryInterface = sequelize.getQueryInterface();
    const tableInfo = await queryInterface.describeTable('Products');
    
    console.log('Current table structure:', JSON.stringify(tableInfo, null, 2));

    // Check if stock column exists and is the correct type
    if (tableInfo.stock) {
      console.log('Stock column exists. Type:', tableInfo.stock.type);
      
      // If stock is not JSON type, we need to update it
      if (tableInfo.stock.type !== 'JSON') {
        console.log('Updating stock column to JSON type...');
        
        // SQLite doesn't support ALTER COLUMN for changing types, so we'll use a transaction
        const transaction = await sequelize.transaction();
        
        try {
          // 1. Rename the existing table
          await queryInterface.renameTable('Products', 'Products_old');
          
          // 2. Create a new table with the correct schema
          await queryInterface.createTable('Products', {
            id: {
              type: DataTypes.UUID,
              defaultValue: DataTypes.UUIDV4,
              primaryKey: true
            },
            name: {
              type: DataTypes.STRING(100),
              allowNull: false
            },
            description: {
              type: DataTypes.STRING(500),
              allowNull: false
            },
            category: {
              type: DataTypes.ENUM('vegetables', 'fruits', 'dairy', 'herbs', 'organic'),
              allowNull: false
            },
            subcategory: {
              type: DataTypes.STRING,
              allowNull: false
            },
            price: {
              type: DataTypes.DECIMAL(10, 2),
              allowNull: false
            },
            stock: {
              type: DataTypes.JSON,
              allowNull: false,
              defaultValue: { quantity: 10, unit: 'kg' }
            },
            images: {
              type: DataTypes.JSON,
              allowNull: true
            },
            ratings: {
              type: DataTypes.JSON,
              allowNull: true
            },
            isActive: {
              type: DataTypes.BOOLEAN,
              defaultValue: true
            },
            createdAt: {
              allowNull: false,
              type: DataTypes.DATE,
              defaultValue: DataTypes.NOW
            },
            updatedAt: {
              allowNull: false,
              type: DataTypes.DATE,
              defaultValue: DataTypes.NOW
            }
          });
          
          // 3. Copy data from old table to new table
          const [results] = await sequelize.query('SELECT * FROM Products_old');
          
          for (const row of results) {
            // Ensure stock is in the correct format
            let stockValue = { quantity: 10, unit: 'kg' };
            
            if (row.stock) {
              try {
                // If stock is a string, try to parse it
                const parsedStock = typeof row.stock === 'string' ? JSON.parse(row.stock) : row.stock;
                stockValue = {
                  quantity: typeof parsedStock.quantity === 'number' ? parsedStock.quantity : 10,
                  unit: parsedStock.unit || 'kg'
                };
              } catch (e) {
                console.warn(`Could not parse stock for product ${row.id}:`, e.message);
              }
            }
            
            await sequelize.query(
              `INSERT INTO Products (id, name, description, category, subcategory, price, stock, images, ratings, isActive, createdAt, updatedAt)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              {
                replacements: [
                  row.id,
                  row.name,
                  row.description,
                  row.category,
                  row.subcategory,
                  row.price,
                  JSON.stringify(stockValue),
                  JSON.stringify(row.images || []),
                  JSON.stringify(row.ratings || { average: 0, count: 0 }),
                  row.isActive !== undefined ? row.isActive : true,
                  row.createdAt || new Date(),
                  row.updatedAt || new Date()
                ],
                transaction
              }
            );
          }
          
          // 4. Drop the old table
          await queryInterface.dropTable('Products_old', { transaction });
          
          // Commit the transaction
          await transaction.commit();
          console.log('Successfully updated Products table with new stock column type');
          
        } catch (error) {
          // If there's an error, rollback the transaction
          await transaction.rollback();
          console.error('Error during migration:', error);
          throw error;
        }
      } else {
        console.log('Stock column is already of type JSON. No migration needed.');
      }
    } else {
      console.log('Stock column does not exist. Adding it now...');
      
      // Add the stock column if it doesn't exist
      await queryInterface.addColumn('Products', 'stock', {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: { quantity: 10, unit: 'kg' }
      });
      
      console.log('Successfully added stock column to Products table');
    }
    
    console.log('Migration completed successfully!');
    
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    // Close the database connection
    await sequelize.close();
  }
}

// Run the migration
runMigration();
