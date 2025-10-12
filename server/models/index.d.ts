// TypeScript declarations for models/index.js
// This file helps TypeScript understand that these are Sequelize model constructors

import { Sequelize, Model, ModelCtor } from 'sequelize';

// Import individual model types
import { UserModel, UserInstance } from './User';
import { CartModel, CartInstance } from './Cart';
import { WishlistModel, WishlistInstance } from './Wishlist';
import { OrderModel, OrderInstance } from './Order';
import { EmailVerificationTokenModel, EmailVerificationTokenInstance } from './EmailVerificationToken';
import { PasswordResetTokenModel, PasswordResetTokenInstance } from './PasswordResetToken';

// Declare the models as Sequelize model constructors
declare const models: {
  sequelize: Sequelize;
  User: UserModel;
  Cart: CartModel;
  Wishlist: WishlistModel;
  Order: OrderModel;
  Product: any; // Add proper type when Product.d.ts is created
  Banner: any; // Add proper type when Banner.d.ts is created
  Content: any; // Add proper type when Content.d.ts is created
  FAQ: any; // Add proper type when FAQ.d.ts is created
  EmailVerificationToken: EmailVerificationTokenModel;
  PasswordResetToken: PasswordResetTokenModel;
};

export default models;

// Export individual models and their types for use in other files
export {
  UserModel, UserInstance,
  CartModel, CartInstance,
  WishlistModel, WishlistInstance,
  OrderModel, OrderInstance,
  EmailVerificationTokenModel, EmailVerificationTokenInstance,
  PasswordResetTokenModel, PasswordResetTokenInstance
};

// Export individual models as named exports to match JavaScript implementation
export const User: UserModel;
export const Cart: CartModel;
export const Wishlist: WishlistModel;
export const Order: OrderModel;
export const Product: any;
export const Banner: any;
export const Content: any;
export const FAQ: any;
export const EmailVerificationToken: EmailVerificationTokenModel;
export const PasswordResetToken: PasswordResetTokenModel;
export const sequelize: Sequelize;
