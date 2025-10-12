import { Model, Optional, DataTypes, ModelCtor } from 'sequelize';

interface ContentAttributes {
  id: string;
  slug: string;
  title: string;
  content: string;
  metaTitle?: string;
  metaDescription?: string;
  isPublished: boolean;
  publishedAt?: Date;
  viewCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ContentCreationAttributes extends Optional<ContentAttributes, 'id' | 'isPublished' | 'publishedAt' | 'viewCount' | 'createdAt' | 'updatedAt'> {}

export interface ContentInstance extends Model<ContentAttributes, ContentCreationAttributes>, ContentAttributes {
  incrementViews: () => Promise<this>;
  getExcerpt: (length?: number) => string;
  
  // Include Sequelize's save method for proper typing
  save: () => Promise<this>;
}

export interface ContentModel extends ModelCtor<ContentInstance> {
  getPublished: () => Promise<ContentInstance[]>;
}

export default ContentInstance;
