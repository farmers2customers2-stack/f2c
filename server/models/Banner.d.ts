import { Model, Optional, ModelStatic, Op } from 'sequelize';

export interface BannerAttributes {
  id: string;
  title: string;
  subtitle?: string | null;
  buttonText?: string | null;
  buttonLink?: string | null;
  imageUrl?: string | null;
  backgroundColor?: string | null;
  textColor?: string | null;
  order: number;
  isActive: boolean;
  startDate?: Date | null;
  endDate?: Date | null;
  clickCount: number;
  impressionCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface BannerCreationAttributes extends Optional<BannerAttributes, 
  'id' | 'subtitle' | 'buttonText' | 'buttonLink' | 'imageUrl' | 
  'backgroundColor' | 'textColor' | 'isActive' | 'clickCount' | 
  'impressionCount' | 'createdAt' | 'updatedAt' | 'startDate' | 'endDate'
> {}

export interface BannerInstance extends Model<BannerAttributes, BannerCreationAttributes>, BannerAttributes {
  // Instance methods
  isCurrentlyActive(): boolean;
  incrementClicks(): Promise<this>;
  incrementImpressions(): Promise<this>;
  
  // Sequelize instance methods
  increment(fields: string | string[], options?: any): Promise<this>;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}

// Extend ModelStatic to include our custom static methods
export interface BannerModel extends ModelStatic<BannerInstance> {
  new (values?: BannerCreationAttributes, options?: any): BannerInstance;
  
  // Custom static methods
  getActiveBanners: () => Promise<BannerInstance[]>;
  
  // Inherited ModelStatic methods
  findAll: (options?: any) => Promise<BannerInstance[]>;
  // Add other ModelStatic methods as needed
}

declare const Banner: BannerModel;
export default Banner;
