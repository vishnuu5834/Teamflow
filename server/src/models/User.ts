import { Schema, model, type InferSchemaType } from 'mongoose'

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  avatar: {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
  },
  jobTitle: { type: String, default: '', trim: true },
  bio: { type: String, default: '', trim: true },
  theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
  refreshTokenHash: { type: String, default: null, select: false },
  passwordResetToken: { type: String, default: null, select: false },
  passwordResetExpires: { type: Date, default: null, select: false },
  lastLoginAt: { type: Date, default: null },
  notificationPreferences: {
    taskAssignments: { type: Boolean, default: true },
    taskComments: { type: Boolean, default: true },
    projectInvitations: { type: Boolean, default: true },
    deadlineReminders: { type: Boolean, default: true },
  },
}, { timestamps: true })

export type UserDocument = InferSchemaType<typeof userSchema>
export const User = model('User', userSchema)
