import { Schema, model } from 'mongoose'

const commentSchema = new Schema({
  task: { type: Schema.Types.ObjectId, ref: 'Task', required: true },
  project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  body: { type: String, required: true, trim: true, maxlength: 5000 },
  editedAt: { type: Date, default: null },
}, { timestamps: true })

commentSchema.index({ task: 1, createdAt: 1 })
export const Comment = model('Comment', commentSchema)
