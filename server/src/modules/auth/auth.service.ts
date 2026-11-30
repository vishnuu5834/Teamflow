import crypto from 'node:crypto'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { env } from '../../config/env.js'
import { User } from '../../models/User.js'
import { AppError } from '../../utils/AppError.js'
import nodemailer from 'nodemailer'

const ACCESS_TTL = '15m'
const REFRESH_TTL = '7d'

export interface AuthUser {
  id: string
  name: string
  email: string
  avatar: { url: string; publicId: string }
  jobTitle: string
  bio: string
  theme: 'light' | 'dark' | 'system'
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

function toAuthUser(user: InstanceType<typeof User>): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: {
      url: user.avatar?.url ?? '',
      publicId: user.avatar?.publicId ?? '',
    },
    jobTitle: user.jobTitle,
    bio: user.bio,
    theme: user.theme,
  }
}

function signAccessToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_ACCESS_SECRET, { expiresIn: ACCESS_TTL })
}

function signRefreshToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TTL })
}

export async function register(input: { name: string; email: string; password: string }) {
  const existing = await User.findOne({ email: input.email }).lean()
  if (existing) throw new AppError(409, 'EMAIL_IN_USE', 'An account already exists with this email')
  const passwordHash = await bcrypt.hash(input.password, 12)
  const user = await User.create({ name: input.name, email: input.email, passwordHash })
  const accessToken = signAccessToken(user.id)
  const refreshToken = signRefreshToken(user.id)
  user.refreshTokenHash = hashToken(refreshToken)
  await user.save()
  return { accessToken, refreshToken, user: toAuthUser(user) }
}

export async function login(input: { email: string; password: string }) {
  const user = await User.findOne({ email: input.email }).select('+passwordHash +refreshTokenHash')
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password')
  }
  const accessToken = signAccessToken(user.id)
  const refreshToken = signRefreshToken(user.id)
  user.refreshTokenHash = hashToken(refreshToken)
  user.lastLoginAt = new Date()
  await user.save()
  return { accessToken, refreshToken, user: toAuthUser(user) }
}

export async function refresh(refreshToken: string) {
  let payload: jwt.JwtPayload
  try {
    payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as jwt.JwtPayload
  } catch {
    throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired')
  }
  if (!payload.sub) throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh token is invalid')
  const user = await User.findById(payload.sub).select('+refreshTokenHash')
  if (!user) throw new AppError(401, 'INVALID_REFRESH_TOKEN', 'Refresh session no longer exists')
  if (user.refreshTokenHash !== hashToken(refreshToken)) {
    user.refreshTokenHash = null
    await user.save()
    throw new AppError(401, 'REFRESH_TOKEN_REUSE', 'Refresh token reuse detected; session revoked')
  }
  const accessToken = signAccessToken(user.id)
  const nextRefreshToken = signRefreshToken(user.id)
  user.refreshTokenHash = hashToken(nextRefreshToken)
  await user.save()
  return { accessToken, refreshToken: nextRefreshToken, user: toAuthUser(user) }
}

export async function logout(userId: string) {
  await User.findByIdAndUpdate(userId, { refreshTokenHash: null })
}

export async function getMe(userId: string) {
  const user = await User.findById(userId)
  if (!user) throw new AppError(404, 'USER_NOT_FOUND', 'User not found')
  return toAuthUser(user)
}

export async function forgotPassword(email: string) {
  const user = await User.findOne({ email }).select('+passwordResetToken +passwordResetExpires')
  if (user) {
    const token = crypto.randomBytes(32).toString('hex')
    user.passwordResetToken = hashToken(token)
    user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000)
    await user.save()
    const resetUrl = `${env.PASSWORD_RESET_URL}/${token}`
    if (env.NODE_ENV === 'development') {
      process.stderr.write(`[dev] Password reset link: ${resetUrl}\n`)
    }
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT ?? 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      })
      await transporter.sendMail({
        from: process.env.SMTP_FROM ?? process.env.SMTP_USER,
        to: email,
        subject: 'Reset your DevFlow password',
        text: `Reset your password: ${resetUrl}`,
      })
    }
  }
  return { message: 'If an account exists for that email, password reset instructions have been sent' }
}

export async function resetPassword(token: string, password: string) {
  const tokenHash = hashToken(token)
  const user = await User.findOne({
    passwordResetToken: tokenHash,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpires +passwordHash')
  if (!user) throw new AppError(400, 'INVALID_RESET_TOKEN', 'Reset token is invalid or expired')
  user.passwordHash = await bcrypt.hash(password, 12)
  user.passwordResetToken = null
  user.passwordResetExpires = null
  user.refreshTokenHash = null
  await user.save()
  return { message: 'Password has been reset successfully' }
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await User.findById(userId).select('+passwordHash')
  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new AppError(401, 'INVALID_PASSWORD', 'Current password is incorrect')
  }
  user.passwordHash = await bcrypt.hash(newPassword, 12)
  user.refreshTokenHash = null
  await user.save()
}

export async function updateProfile(userId: string, input: {
  name?: string
  jobTitle?: string
  bio?: string
  theme?: 'light' | 'dark' | 'system'
  notificationPreferences?: {
    taskAssignments: boolean
    taskComments: boolean
    projectInvitations: boolean
    deadlineReminders: boolean
  }
}) {
  const user = await User.findByIdAndUpdate(userId, input, { new: true, runValidators: true })
  if (!user) throw new AppError(404, 'USER_NOT_FOUND', 'User not found')
  return toAuthUser(user)
}
