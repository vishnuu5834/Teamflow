import { Schema, model } from 'mongoose'

const attachmentSchema = new Schema({
  url: { type: String, required: true },
  publicId: { type: String, required: true },
  name: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
  uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
}, { _id: true })

const taskSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, default: '', trim: true, maxlength: 10000 },
  project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  assignee: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  reporter: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium', index: true },
  status: { type: String, enum: ['todo', 'in_progress', 'in_review', 'done'], default: 'todo', index: true },
  dueDate: { type: Date, default: null },
  tags: { type: [String], default: [] },
  attachments: { type: [attachmentSchema], default: [] },
  position: { type: Number, required: true, default: 65536 },
  completedAt: { type: Date, default: null },
  taskNumber: { type: Number, required: true },
  reminderSentAt: { type: Date, default: null },
}, { timestamps: true })

taskSchema.index({ project: 1, status: 1, position: 1 })
taskSchema.index({ assignee: 1, status: 1 })
taskSchema.index({ project: 1, dueDate: 1 })
taskSchema.index({ title: 'text', description: 'text', tags: 'text' })
taskSchema.index({ project: 1, taskNumber: 1 }, { unique: true })

export const Task = model('Task', taskSchema)
