import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.js'
import { validate } from '../../middleware/validate.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import * as controller from './auth.controller.js'
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from './auth.schema.js'

export const authRouter = Router()

authRouter.post('/register', validate(registerSchema), asyncHandler(controller.register))
authRouter.post('/login', validate(loginSchema), asyncHandler(controller.login))
authRouter.post('/refresh', asyncHandler(controller.refresh))
authRouter.post('/logout', requireAuth, asyncHandler(controller.logout))
authRouter.post('/forgot-password', validate(forgotPasswordSchema), asyncHandler(controller.forgotPassword))
authRouter.post('/reset-password/:token', validate(resetPasswordSchema), asyncHandler(controller.resetPassword))
authRouter.get('/me', requireAuth, asyncHandler(controller.me))
