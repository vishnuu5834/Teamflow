import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.js'
import { requireProjectRole } from '../../middleware/projectRole.js'
import { validate } from '../../middleware/validate.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import * as controller from './task.controller.js'
import { createTaskSchema, listTasksSchema, moveTaskSchema, updateTaskSchema } from './task.schema.js'
import multer from 'multer'
import { v2 as cloudinary } from 'cloudinary'
import { env } from '../../config/env.js'
import type { AuthenticatedRequest } from '../../middleware/auth.js'
import { Task } from '../../models/Task.js'
import { AppError } from '../../utils/AppError.js'
import { success } from '../../utils/responses.js'
import { Project } from '../../models/Project.js'
import { emitToProject } from '../../sockets/socketService.js'

const attachmentUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    callback(null, [
      'image/jpeg', 'image/png', 'image/webp', 'application/pdf',
      'text/plain', 'application/zip',
    ].includes(file.mimetype))
  },
})

if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  })
}

export const taskRouter = Router()

taskRouter.use(requireAuth)
taskRouter.get('/mine', asyncHandler(controller.mine))
taskRouter.get('/project/:id', validate(listTasksSchema), requireProjectRole('owner', 'admin', 'member'), asyncHandler(controller.list))
taskRouter.post('/project/:id', validate(createTaskSchema), requireProjectRole('owner', 'admin', 'member'), asyncHandler(controller.create))
taskRouter.get('/:id', asyncHandler(controller.get))
taskRouter.patch('/:id', validate(updateTaskSchema), asyncHandler(controller.update))
taskRouter.patch('/:id/move', validate(moveTaskSchema), asyncHandler(controller.move))
taskRouter.post('/:id/attachments', attachmentUpload.single('attachment'), asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError(400, 'INVALID_FILE', 'Unsupported attachment or file is missing')
  if (!env.CLOUDINARY_CLOUD_NAME) throw new AppError(503, 'UPLOAD_UNAVAILABLE', 'Cloudinary is not configured')
  const task = await Task.findById(req.params.id)
  if (!task) throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found')
  const project = await Project.findById(task.project).lean()
  const userId = (req as AuthenticatedRequest).userId
  if (!project?.members.some((member) => member.user.toString() === userId)) {
    throw new AppError(403, 'FORBIDDEN', 'You are not a project member')
  }
  const dataUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
  const uploaded = await cloudinary.uploader.upload(dataUrl, { folder: 'devflow/attachments', resource_type: 'auto' })
  const attachment = {
    url: uploaded.secure_url,
    publicId: uploaded.public_id,
    name: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    uploadedBy: userId,
  }
  task.attachments.push(attachment)
  await task.save()
  emitToProject(task.project.toString(), 'task:updated', task.toObject())
  success(res, 201, attachment, 'Attachment uploaded')
}))
taskRouter.delete('/:id/attachments/:attachmentId', asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
  if (!task) throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found')
  const project = await Project.findById(task.project).lean()
  const userId = (req as AuthenticatedRequest).userId
  if (!project?.members.some((member) => member.user.toString() === userId)) {
    throw new AppError(403, 'FORBIDDEN', 'You are not a project member')
  }
  const attachmentIndex = task.attachments.findIndex((item) => item._id?.toString() === req.params.attachmentId)
  const attachment = attachmentIndex >= 0 ? task.attachments[attachmentIndex] : undefined
  if (!attachment) throw new AppError(404, 'ATTACHMENT_NOT_FOUND', 'Attachment not found')
  if (env.CLOUDINARY_CLOUD_NAME) await cloudinary.uploader.destroy(attachment.publicId)
  task.attachments.splice(attachmentIndex, 1)
  await task.save()
  emitToProject(task.project.toString(), 'task:updated', task.toObject())
  success(res, 200, null, 'Attachment deleted')
}))
taskRouter.delete('/:id', asyncHandler(controller.remove))
