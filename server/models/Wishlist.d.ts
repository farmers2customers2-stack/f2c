import { Model, Optional, ModelCtor } from 'sequelize';
import { ProductInstance } from './Product.d';

export interface WishlistItem {
  productId: string;
  addedAt?: Date;
}

interface WishlistAttributes {
  id: string;
  userId: string;
  items: WishlistItem[];
  totalItems: number;
  lastUpdated: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface WishlistCreationAttributes extends Optional<WishlistAttributes, 'id' | 'items' | 'totalItems' | 'lastUpdated' | 'createdAt' | 'updatedAt'> {}

export interface WishlistInstance extends Model<WishlistAttributes, WishlistCreationAttributes>, WishlistAttributes {
  addItem: (productId: string) => Promise<this>;
  removeItem: (productId: string) => Promise<this>;
  clearWishlist: () => Promise<this>;

  save: () => Promise<this>;
}

export interface WishlistModel extends ModelCtor<WishlistInstance> {
  // Add any static methods if they exist for Wishlist
}

export default WishlistInstance;
