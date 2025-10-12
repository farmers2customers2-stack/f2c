import { Model, Optional, ModelCtor } from 'sequelize';

export interface UserAttributes {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  address: {
    street?: string;
    area?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  role: 'customer' | 'admin' | 'delivery';
  isVerified: boolean;
  preferences: {
    organic: boolean;
    localFarms: boolean;
    notifications: boolean;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'role' | 'isVerified' | 'preferences' | 'createdAt' | 'updatedAt'> {}

export interface UserInstance extends Model<UserAttributes, UserCreationAttributes>, UserAttributes {
  comparePassword(candidatePassword: string): Promise<boolean>;
  toJSON(): object;
}

export interface UserModel extends ModelCtor<UserInstance> {
  findByEmail(email: string): Promise<UserInstance | null>;
  // Sequelize static methods like hasOne, belongsTo, hasMany are inherited from ModelCtor
}

declare const User: UserModel;
export default User;
