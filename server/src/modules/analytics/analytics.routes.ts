import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import * as controller from './analytics.controller.js'

export const analyticsRouter = Router()
analyticsRouter.use(requireAuth)
analyticsRouter.get('/overview', asyncHandler(controller.overview))
analyticsRouter.get('/projects/:id', asyncHandler(controller.project))
