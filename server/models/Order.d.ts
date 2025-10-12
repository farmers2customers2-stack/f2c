import { Model, Optional, ModelCtor } from 'sequelize';

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
  name: string;
  imageUrl?: string;
  unit?: string;
}

export interface OrderTimelineEvent {
  status: string;
  timestamp: Date;
  note?: string;
}

export interface OrderAttributes {
  id: string;
  orderNumber: string;
  userId: string;
  items: OrderItem[];
  orderSummary: {
    subtotal: number;
    tax?: number;
    deliveryFee?: number;
    total: number;
  };
  deliveryAddress: {
    name: string;
    phone: string;
    street: string;
    area: string;
    city: string;
    state: string;
    pincode: string;
  };
  paymentDetails: {
    method: 'cod' | 'online' | 'upi';
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    paidAt?: Date;
  };
  orderStatus: 'pending' | 'confirmed' | 'preparing' | 'out-for-delivery' | 'delivered' | 'cancelled';
  deliveryDetails: {
    coldChain?: boolean;
    deliveredDate?: Date;
    expectedDate?: Date;
  };
  timeline: OrderTimelineEvent[];
  freshnessReport: object;
  customerNotes?: string;
  adminNotes?: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface OrderCreationAttributes extends Optional<OrderAttributes, 'id' | 'orderNumber' | 'orderStatus' | 'deliveryDetails' | 'timeline' | 'freshnessReport' | 'isActive' | 'createdAt' | 'updatedAt'> {}

export interface OrderInstance extends Model<OrderAttributes, OrderCreationAttributes>, OrderAttributes {
  updateStatus(newStatus: string, note?: string): Promise<this>;
  getOrderAge(): number;
  getDeliveryStatus(): string;
  toJSON(): object & {
    orderAge: number;
    deliveryStatus: string;
  };
}

export interface OrderModel extends ModelCtor<OrderInstance> {
  findByOrderNumber(orderNumber: string): Promise<OrderInstance | null>;
  // Sequelize static methods are inherited from ModelCtor
}

declare const Order: OrderModel;
export default Order;
