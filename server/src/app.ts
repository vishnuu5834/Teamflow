import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import mongoSanitize from 'express-mongo-sanitize'
import helmet from 'helmet'
import { env } from './config/env.js'
import { errorHandler } from './middleware/errorHandler.js'
import { success } from './utils/responses.js'
import { authRouter } from './modules/auth/auth.routes.js'
import { usersRouter } from './modules/users/users.routes.js'
import { projectRouter } from './modules/projects/project.routes.js'
import { invitationRouter } from './modules/projects/invitation.routes.js'
import { taskRouter } from './modules/tasks/task.routes.js'
import { commentRouter } from './modules/comments/comment.routes.js'
import { notificationRouter } from './modules/notifications/notification.routes.js'
import { activityRouter } from './modules/activity/activity.routes.js'
import { analyticsRouter } from './modules/analytics/analytics.routes.js'
import { searchRouter } from './modules/search/search.routes.js'

export const app = express()

app.disable('x-powered-by')
app.use(helmet())
const allowedOrigins = env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
if (env.NODE_ENV === 'development') {
  allowedOrigins.push('http://localhost:5173', 'http://127.0.0.1:5173')
}

app.use(cors({
  origin: [...new Set(allowedOrigins)],
  credentials: true,
}))
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true, limit: '1mb' }))
app.use(cookieParser())
app.use(mongoSanitize())
app.get('/', (_req, res) => {
  success(res, 200, {
    name: 'DevFlow API',
    status: 'running',
    health: '/api/v1/health',
  })
})

app.get('/api/v1/health', (_req, res) => {
  success(res, 200, { status: 'ok', timestamp: new Date().toISOString() })
})

app.use('/api/v1/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.NODE_ENV === 'production' ? 30 : 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many login attempts. Please wait a few minutes and try again.',
      },
    })
  },
}))
app.use('/api/v1/auth', authRouter)
app.use('/api/v1/users', usersRouter)
app.use('/api/v1/projects', projectRouter)
app.use('/api/v1/invitations', invitationRouter)
app.use('/api/v1/tasks', taskRouter)
app.use('/api/v1', commentRouter)
app.use('/api/v1/notifications', notificationRouter)
app.use('/api/v1', activityRouter)
app.use('/api/v1/analytics', analyticsRouter)
app.use('/api/v1/search', searchRouter)

app.use(errorHandler)
