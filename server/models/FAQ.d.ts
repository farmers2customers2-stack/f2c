import { Model, Optional, DataTypes, ModelCtor } from 'sequelize';

interface FAQAttributes {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  isPublished: boolean;
  viewCount: number;
  helpfulCount: number;
  notHelpfulCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface FAQCreationAttributes extends Optional<FAQAttributes, 'id' | 'category' | 'order' | 'isPublished' | 'viewCount' | 'helpfulCount' | 'notHelpfulCount' | 'createdAt' | 'updatedAt'> {}

export interface FAQInstance extends Model<FAQAttributes, FAQCreationAttributes>, FAQAttributes {
  incrementViews: () => Promise<this>;
  markHelpful: () => Promise<this>;
  markNotHelpful: () => Promise<this>;
  getHelpfulnessRatio: () => number;

  save: () => Promise<this>;
}

export interface FAQModel extends ModelCtor<FAQInstance> {
  getByCategory: (category: string) => Promise<FAQInstance[]>;
  getCategories: () => Promise<string[]>;
  search: (query: string) => Promise<FAQInstance[]>;
}

export default FAQInstance;
