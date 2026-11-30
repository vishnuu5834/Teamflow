import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import * as controller from './activity.controller.js'

export const activityRouter = Router()
activityRouter.use(requireAuth)
activityRouter.get('/projects/:id/activities', asyncHandler(controller.projectActivities))
activityRouter.get('/activities/recent', asyncHandler(controller.recent))
