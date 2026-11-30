import { Schema, model, type InferSchemaType } from 'mongoose'

const projectSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, default: '', trim: true, maxlength: 2000 },
  status: { type: String, enum: ['active', 'completed', 'archived'], default: 'active', index: true },
  startDate: { type: Date, default: null },
  deadline: { type: Date, default: null },
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  members: [{
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['owner', 'admin', 'member'], required: true },
    joinedAt: { type: Date, default: Date.now },
  }],
  color: { type: String, default: '#6366f1' },
  key: { type: String, required: true, uppercase: true, trim: true, maxlength: 10 },
}, { timestamps: true })

projectSchema.index({ 'members.user': 1 })
projectSchema.index({ name: 'text', description: 'text' })

export type ProjectDocument = InferSchemaType<typeof projectSchema>
export const Project = model('Project', projectSchema)
