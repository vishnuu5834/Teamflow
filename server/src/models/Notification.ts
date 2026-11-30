import { Schema, model } from 'mongoose'

const notificationSchema = new Schema({
  recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['task_assigned', 'project_invitation', 'task_comment', 'deadline_approaching', 'task_status_changed'], required: true },
  message: { type: String, required: true },
  entity: { kind: String, id: String },
  project: { type: Schema.Types.ObjectId, ref: 'Project', default: null },
  read: { type: Boolean, default: false },
  readAt: { type: Date, default: null },
}, { timestamps: true })

notificationSchema.index({ recipient: 1, read: 1, createdAt: -1 })
export const Notification = model('Notification', notificationSchema)
