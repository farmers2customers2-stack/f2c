import { Model, Optional, ModelCtor } from 'sequelize';

interface ProductAttributes {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: ProductStock; // Use specific interface
  imageUrl: string;
  categoryId: string;
  sellerId: string;
  averageRating: number;
  reviewCount: number;
  createdAt?: Date;
  updatedAt?: Date;
  category: string;
  subcategory: string;
  unit: string;
  images: ProductImage[]; // Use specific interface
  freshness: ProductFreshness; // Use specific interface
  farm: ProductFarm; // Use specific interface
  nutritionalInfo: object;
  tags: string[];
  seasonal: boolean;
  bestSeller: boolean;
  discount: ProductDiscount; // Use specific interface
  ratings: ProductRatings; // Use specific interface
  isActive: boolean;
}

export interface ProductImage {
  url: string;
  alt: string;
}

export interface ProductStock {
  quantity: number;
  threshold: number;
}

export interface ProductFreshness {
  expiryDate?: Date;
  // Add other freshness properties if any
}

export interface ProductFarm {
  name: string;
  location: string;
  // Add other farm properties if any
}

export interface ProductDiscount {
  percentage: number;
  validUntil: Date | null;
}

export interface ProductRatings {
  average: number;
  count: number;
}

interface ProductCreationAttributes extends Optional<ProductAttributes, 'id' | 'averageRating' | 'reviewCount' | 'createdAt' | 'updatedAt' | 'stock' | 'ratings' | 'discount' | 'freshness' | 'nutritionalInfo' | 'tags' | 'seasonal' | 'bestSeller' | 'isActive'> {}

export interface ProductInstance extends Model<ProductAttributes, ProductCreationAttributes>, ProductAttributes {
  getDiscountedPrice: () => number;
  getStockStatus: () => 'out-of-stock' | 'low-stock' | 'in-stock';
  getFreshnessStatus: () => 'fresh' | 'expired' | 'expires-soon' | 'moderate';
  toJSON: () => object;

  save: () => Promise<this>;
  increment: (field: string | string[], amount?: number | {}, options?: any) => Promise<this>;
  getDataValue: (key: keyof ProductAttributes) => any;
  setDataValue: (key: keyof ProductAttributes, value: any) => void;
}

export interface ProductModel extends ModelCtor<ProductInstance> {
  findByCategory: (categoryId: string) => Promise<ProductInstance[]>;
  search: (query: string) => Promise<ProductInstance[]>;
}

export default ProductInstance;
