import { Model, Optional, ModelCtor } from 'sequelize';
import { UserInstance } from './User';

export interface PasswordResetTokenAttributes {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface PasswordResetTokenCreationAttributes extends Optional<PasswordResetTokenAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export interface PasswordResetTokenInstance extends Model<PasswordResetTokenAttributes, PasswordResetTokenCreationAttributes>, PasswordResetTokenAttributes {
  user?: UserInstance;
}

export interface PasswordResetTokenModel extends ModelCtor<PasswordResetTokenInstance> {
  generateToken(): string;
  createForUser(userId: string): Promise<PasswordResetTokenInstance>;
  verifyToken(token: string): Promise<{success: boolean, user?: UserInstance, message?: string}>;
  resetPassword(token: string, newPassword: string): Promise<{success: boolean, message?: string}>;
  associate?(models: any): void;
}

declare const PasswordResetToken: PasswordResetTokenModel;
export default PasswordResetToken;
