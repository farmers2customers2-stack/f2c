const { DataTypes, Op } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * @typedef {import('./Order.d').OrderInstance} OrderInstance
 * @typedef {import('./Order.d').OrderModel} OrderModel
 */

// Define the model
const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  orderNumber: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  items: {
    type: DataTypes.JSONB,
    allowNull: false,
    validate: {
      /** @param {any} value */
      isValidItems(value) {
        if (!Array.isArray(value) || value.length === 0) {
          throw new Error('Order must have at least one item');
        }
        value.forEach(item => {
          if (!item.productId || !item.name || !item.price || !item.quantity || !item.unit) {
            throw new Error('Each item must have productId, name, price, quantity, and unit');
          }
        });
      }
    }
  },
  orderSummary: {
    type: DataTypes.JSONB,
    allowNull: false,
    validate: {
      /** @param {any} value */
      isValidSummary(value) {
        if (!value.subtotal || !value.total) {
          throw new Error('Order summary must include subtotal and total');
        }
      }
    }
  },
  deliveryAddress: {
    type: DataTypes.JSONB,
    allowNull: false,
    validate: {
      /** @param {any} value */
      isValidAddress(value) {
        const required = ['name', 'phone', 'street', 'area', 'city', 'state', 'pincode'];
        for (const field of required) {
          if (!value[field]) {
            throw new Error(`Delivery address must include ${field}`);
          }
        }
      }
    }
  },
  paymentDetails: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {
      method: 'cod',
      status: 'pending'
    },
    validate: {
      /** @param {any} value */
      isValidPayment(value) {
        const validMethods = ['cod', 'online', 'upi'];
        const validStatuses = ['pending', 'completed', 'failed', 'refunded'];
        
        if (!validMethods.includes(value.method)) {
          throw new Error('Invalid payment method');
        }
        if (!validStatuses.includes(value.status)) {
          throw new Error('Invalid payment status');
        }
      }
    }
  },
  orderStatus: {
    type: DataTypes.ENUM('pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered', 'cancelled'),
    defaultValue: 'pending'
  },
  deliveryDetails: {
    type: DataTypes.JSONB,
    defaultValue: {
      coldChain: false
    }
  },
  timeline: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  freshnessReport: {
    type: DataTypes.JSONB,
    defaultValue: {}
  },
  customerNotes: {
    type: DataTypes.TEXT
  },
  adminNotes: {
    type: DataTypes.TEXT
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  timestamps: true,
  hooks: {
    beforeCreate: async (/** @type {OrderInstance} */ order) => {
      // Generate order number
      if (!order.orderNumber) {
        const date = new Date();
        const dateStr = date.getFullYear().toString().slice(-2) + 
                       (date.getMonth() + 1).toString().padStart(2, '0') + 
                       date.getDate().toString().padStart(2, '0');
        
        // Find the last order of the day
        const lastOrder = await Order.findOne({
          where: {
            orderNumber: {
              [Op.like]: `MFM${dateStr}%`
            }
          },
          order: [['orderNumber', 'DESC']]
        });

        let sequence = 1;
        if (lastOrder) {
          const lastSequence = parseInt(lastOrder.orderNumber.slice(-4));
          sequence = lastSequence + 1;
        }

        order.orderNumber = `MFM${dateStr}${sequence.toString().padStart(4, '0')}`;
      }

      // Add initial timeline entry
      order.timeline = [{
        status: 'pending',
        timestamp: new Date(),
        note: 'Order placed successfully'
      }];
    }
  }
});

// Add static methods to the model
/**
 * Find order by order number
 * @param {string} orderNumber - The order number to search for
 * @returns {Promise<OrderInstance|null>} The order instance or null if not found
 * @this {OrderModel}
 */
// @ts-ignore - Dynamic method assignment for Sequelize model
Order.findByOrderNumber = async function(orderNumber) {
  return this.findOne({ where: { orderNumber } });
};

// Assign prototype methods with proper typing
/**
 * Update order status and timeline
 * @param {string} newStatus - The new status to set
 * @param {string} [note=''] - Optional note for the status change
 * @returns {Promise<OrderInstance>} The updated order instance
 * @this {OrderInstance}
 */
// @ts-ignore - Dynamic prototype method assignment
Order.prototype.updateStatus = async function(newStatus, note = '') {
  // Type assertion for orderStatus assignment
  this.orderStatus = /** @type {'pending' | 'confirmed' | 'preparing' | 'out-for-delivery' | 'delivered' | 'cancelled'} */ (newStatus);

  const timeline = [...this.timeline];
  timeline.push({
    status: newStatus,
    timestamp: new Date(),
    note
  });
  this.timeline = timeline;

  // Update specific dates based on status
  if (newStatus === 'delivered') {
    const deliveryDetails = { ...this.deliveryDetails };
    deliveryDetails.deliveredDate = new Date();
    this.deliveryDetails = deliveryDetails;

    const paymentDetails = { ...this.paymentDetails };
    paymentDetails.status = 'completed';
    paymentDetails.paidAt = new Date();
    this.paymentDetails = paymentDetails;
  }

  return await this.save();
};

/**
 * Get order age in days
 * @returns {number} The age of the order in days
 * @this {OrderInstance}
 */
// @ts-ignore - Dynamic prototype method assignment
Order.prototype.getOrderAge = function() {
  const now = new Date();
  const created = this.createdAt ? new Date(this.createdAt) : new Date();
  const diffTime = Math.abs(now.getTime() - created.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

/**
 * Get delivery status based on order status and delivery details
 * @returns {string} The delivery status
 * @this {OrderInstance}
 */
// @ts-ignore - Dynamic prototype method assignment
Order.prototype.getDeliveryStatus = function() {
  if (this.orderStatus === 'delivered') return 'delivered';
  if (this.orderStatus === 'cancelled') return 'cancelled';

  if (this.deliveryDetails && this.deliveryDetails.expectedDate) {
    const expectedDate = new Date(this.deliveryDetails.expectedDate);
    const now = new Date();

    if (now > expectedDate) return 'delayed';
  }

  if (this.orderStatus === 'out-for-delivery') return 'in-transit';
  return 'processing';
};

/**
 * Convert order instance to plain object, including virtual fields
 * @returns {Object} Order object with virtual fields
 * @this {OrderInstance}
 */
// @ts-ignore - Dynamic prototype method assignment
Order.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  values.orderAge = this.getOrderAge();
  values.deliveryStatus = this.getDeliveryStatus();
  return values;
};

// Export the model (TypeScript will infer the correct type)
// The @ts-ignore comments above handle the dynamic method assignments
module.exports = Order;
