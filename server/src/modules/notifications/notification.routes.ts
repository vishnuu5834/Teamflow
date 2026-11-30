import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import * as controller from './notification.controller.js'

export const notificationRouter = Router()
notificationRouter.use(requireAuth)
notificationRouter.get('/', asyncHandler(controller.list))
notificationRouter.get('/unread-count', asyncHandler(controller.unreadCount))
notificationRouter.patch('/read-all', asyncHandler(controller.markAllRead))
notificationRouter.patch('/:id/read', asyncHandler(controller.markRead))
