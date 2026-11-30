import { Schema, model } from 'mongoose'

const activitySchema = new Schema({
  project: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  task: { type: Schema.Types.ObjectId, ref: 'Task', default: null },
  actor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  meta: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: true })

activitySchema.index({ project: 1, createdAt: -1 })
export const Activity = model('Activity', activitySchema)
