import { Schema, model } from 'mongoose'

const invitationSchema = new Schema({
  project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  invitedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  role: { type: String, enum: ['admin', 'member'], required: true },
  tokenHash: { type: String, required: true, select: false },
  status: { type: String, enum: ['pending', 'accepted', 'declined', 'expired'], default: 'pending', index: true },
  expiresAt: { type: Date, required: true },
}, { timestamps: true })

invitationSchema.index(
  { project: 1, email: 1 },
  { unique: true, partialFilterExpression: { status: 'pending' } },
)

export const Invitation = model('Invitation', invitationSchema)
