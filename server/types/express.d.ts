import { Request, Response } from 'express';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        name: string;
        role: string;
      };
    }
  }
}

// Express handler types
export type ExpressHandler = (req: Request, res: Response) => Promise<void> | void;

// Extend Sequelize Model to include custom methods
declare module 'sequelize' {
  interface Model {
    addItem?(productId: string, quantity: number, price: number): Promise<any>;
    removeItem?(productId: string): Promise<any>;
    updateItemQuantity?(productId: string, quantity: number): Promise<any>;
    clearCart?(): Promise<any>;
    get(options?: { plain: boolean }): any;
    set(key: string, value: any): void;
  }
}

export interface CartItem {
  productId: string;
  quantity: number;
  price: number;
  addedAt: Date;
  product?: any;
}

export interface CartData {
  id: string;
  userId: string;
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductData {
  id: string;
  name: string;
  price: number;
  images: any[];
  unit: string;
  stock: {
    quantity: number;
    threshold: number;
  };
  category: string;
  farm: any;
  isActive: boolean;
  discount?: {
    percentage: number;
  };
}
