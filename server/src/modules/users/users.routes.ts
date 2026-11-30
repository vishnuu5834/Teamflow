import { Router } from 'express'
import { v2 as cloudinary } from 'cloudinary'
import multer from 'multer'
import { env } from '../../config/env.js'
import { requireAuth, type AuthenticatedRequest } from '../../middleware/auth.js'
import { validate } from '../../middleware/validate.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { success } from '../../utils/responses.js'
import { User } from '../../models/User.js'
import { AppError } from '../../utils/AppError.js'
import { changePasswordSchema, updateProfileSchema } from '../auth/auth.schema.js'
import { changePassword, updateProfile } from '../auth/auth.service.js'

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    callback(null, ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype))
  },
})

if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  })
}

export const usersRouter = Router()

usersRouter.patch('/me', requireAuth, validate(updateProfileSchema), asyncHandler(async (req, res) => {
  const user = await updateProfile((req as AuthenticatedRequest).userId, req.body)
  success(res, 200, user, 'Profile updated')
}))

usersRouter.patch('/me/password', requireAuth, validate(changePasswordSchema), asyncHandler(async (req, res) => {
  await changePassword((req as AuthenticatedRequest).userId, req.body.currentPassword, req.body.newPassword)
  success(res, 200, null, 'Password changed')
}))

usersRouter.post('/me/avatar', requireAuth, upload.single('avatar'), asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError(400, 'INVALID_FILE', 'A JPG, PNG, or WebP image is required')
  if (!env.CLOUDINARY_CLOUD_NAME) throw new AppError(503, 'UPLOAD_UNAVAILABLE', 'Cloudinary is not configured')
  const dataUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
  const uploaded = await cloudinary.uploader.upload(dataUrl, { folder: 'devflow/avatars', resource_type: 'image' })
  const user = await User.findByIdAndUpdate(
    (req as AuthenticatedRequest).userId,
    { avatar: { url: uploaded.secure_url, publicId: uploaded.public_id } },
    { new: true },
  )
  if (!user) throw new AppError(404, 'USER_NOT_FOUND', 'User not found')
  success(res, 200, { avatar: user.avatar }, 'Avatar updated')
}))

usersRouter.get('/search', requireAuth, asyncHandler(async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
  if (!q) return success(res, 200, [])
  const users = await User.find({
    $or: [
      { name: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
      { email: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
    ],
  }).select('name email avatar jobTitle').limit(10).lean()
  success(res, 200, users)
}))

usersRouter.get('/:id', requireAuth, asyncHandler(async (req, res) => {
  const id = typeof req.params.id === 'string' ? req.params.id : ''
  const user = await User.findById(id).select('name email avatar jobTitle bio theme').lean()
  if (!user) throw new AppError(404, 'USER_NOT_FOUND', 'User not found')
  success(res, 200, user)
}))
