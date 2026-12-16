import mongoose, { Schema, Document, Types } from 'mongoose';

export type RoleName =
  | 'Super Admin'
  | 'Sales Manager'
  | 'Project Manager'
  | 'Content Manager'
  | 'Customer';

export interface IRole extends Document {
  name: RoleName;
  description: string;
  permissions: string[];
  isSystem: boolean;
}

const RoleSchema = new Schema<IRole>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      enum: ['Super Admin', 'Sales Manager', 'Project Manager', 'Content Manager', 'Customer'],
    },
    description: { type: String, required: true },
    permissions: [{ type: String, required: true }],
    isSystem: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'roles' }
);

export const RoleModel = mongoose.model<IRole>('Role', RoleSchema);

export interface IUser extends Document {
  fullName: string;
  email: string;
  passwordHash: string;
  phone?: string;
  country?: string;
  roleName: RoleName;
  roleRef?: Types.ObjectId;
  preferredLanguage: 'en' | 'da' | 'de';
  preferredCurrency: 'GBP' | 'EUR' | 'DKK';
  isActive: boolean;
  consentMarketing: boolean;
  lastLoginAt?: Date;
}

const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 140 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, trim: true, maxlength: 40 },
    country: { type: String, trim: true, maxlength: 80 },
    roleName: {
      type: String,
      required: true,
      enum: ['Super Admin', 'Sales Manager', 'Project Manager', 'Content Manager', 'Customer'],
      default: 'Customer',
    },
    roleRef: { type: Schema.Types.ObjectId, ref: 'Role' },
    preferredLanguage: { type: String, enum: ['en', 'da', 'de'], default: 'en' },
    preferredCurrency: { type: String, enum: ['GBP', 'EUR', 'DKK'], default: 'GBP' },
    isActive: { type: Boolean, default: true },
    consentMarketing: { type: Boolean, default: false },
    lastLoginAt: { type: Date },
  },
  { timestamps: true, collection: 'users' }
);

UserSchema.index({ roleName: 1, isActive: 1 });

export const UserModel = mongoose.model<IUser>('User', UserSchema);
