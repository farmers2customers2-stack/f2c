import { Model, Optional } from 'sequelize';

export interface CartItem {
  productId: string;
  quantity: number;
  price: number;
  addedAt?: Date;
}

interface CartAttributes {
  id: string;
  userId: string;
  items: CartItem[];
  totalAmount: number;
  totalItems: number;
  lastUpdated: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface CartCreationAttributes extends Optional<CartAttributes, 'id' | 'totalAmount' | 'totalItems' | 'lastUpdated' | 'createdAt' | 'updatedAt'> {}

export interface CartInstance extends Model<CartAttributes, CartCreationAttributes>, CartAttributes {
  // Instance methods
  addItem: (productId: string, quantity: number, price: number) => Promise<this>;
  removeItem: (productId: string) => Promise<this>;
  updateItemQuantity: (productId: string, quantity: number) => Promise<this>;
  clearCart: () => Promise<this>;
  
  // Sequelize instance methods
  save: () => Promise<this>;
}

export default CartInstance;
